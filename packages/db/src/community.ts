// 커뮤니티 기능의 DB 질의: 상품 후기, 상품 Q&A, 1:1 문의와 어드민의 답변 처리.
// 화면에는 작성자 이름을 가려서(maskName) 내보낸다.
// and·eq 같은 조건 함수와 정렬(asc·desc), sql 조각을 Drizzle에서 가져온다.
import { and, asc, desc, eq, isNull, sql } from "drizzle-orm";
// DB 연결 타입은 client에서 타입으로만 가져온다.
import type { Db } from "./client";
// 사용할 테이블과 1:1 문의 분류 타입
import { inquiries, questions, reviews, users, type InquiryCategory } from "./schema";

/** 이 모듈이 던지는 오류. 화면에 그대로 보여 줄 한국어 안내를 message에 담는다. */
export class CommunityError extends Error {}

/** 화면에 보일 이름: 첫 글자만 남기고 가린다. (예: 김**) */
export function maskName(name: string): string {
  // 공백을 지우고 글자(이모지 포함) 단위로 나눈다.
  const chars = [...name.trim()];
  // 한 글자면 전부 가리고, 아니면 첫 글자 뒤에 별을 최대 3개 붙인다.
  return chars.length <= 1 ? "*" : chars[0] + "*".repeat(Math.min(chars.length - 1, 3));
}

/** 후기 */
export async function listReviews(db: Db, productId: string) {
  // 후기와 작성자 이름을 한 번에 읽는다.
  const rows = await db
    .select({
      id: reviews.id,
      rating: reviews.rating,
      body: reviews.body,
      createdAt: reviews.createdAt,
      userName: users.name,
      userId: reviews.userId,
    })
    .from(reviews)
    // 후기를 쓴 회원의 이름을 가져오려고 회원 테이블과 합친다.
    .innerJoin(users, eq(users.id, reviews.userId))
    .where(eq(reviews.productId, productId))
    // 최신 후기부터 50개까지만 읽는다.
    .orderBy(desc(reviews.createdAt))
    .limit(50);
  // 실제 이름은 내보내지 않고 가린 이름(author)으로 바꾼다.
  return rows.map(({ userName, ...row }) => ({ ...row, author: maskName(userName) }));
}

/** 상품별 DB 후기 수와 별점 합 (카탈로그의 누적 후기와 합쳐 보여 준다) */
export async function reviewStats(db: Db): Promise<Record<string, { count: number; sum: number }>> {
  const rows = await db
    // count(*)와 sum은 문자열로 오므로 ::int로 정수로 바꾼다.
    .select({ productId: reviews.productId, count: sql<number>`count(*)::int`, sum: sql<number>`sum(${reviews.rating})::int` })
    .from(reviews)
    // 상품별로 묶어 센다.
    .groupBy(reviews.productId);
  // 상품 id를 키로 하는 객체로 만든다.
  return Object.fromEntries(rows.map((r) => [r.productId, { count: r.count, sum: r.sum }]));
}

/** 후기를 쓴다. 상품마다 회원 한 명이 한 번만 쓸 수 있다. */
export async function createReview(db: Db, input: { productId: string; userId: number; rating: number; body: string }) {
  // 별점은 1에서 5 사이 정수만 받는다.
  if (!Number.isInteger(input.rating) || input.rating < 1 || input.rating > 5) throw new CommunityError("별점은 1에서 5 사이로 골라 주세요.");
  // 같은 회원이 같은 상품에 쓴 후기가 이미 있는지 확인한다.
  const exists = await db.query.reviews.findFirst({
    where: and(eq(reviews.productId, input.productId), eq(reviews.userId, input.userId)),
  });
  // 이미 있으면 막는다.
  if (exists) throw new CommunityError("이 상품에는 이미 후기를 남겼습니다.");
  // 새 후기를 넣고 만들어진 행을 돌려준다.
  const [row] = await db.insert(reviews).values(input).returning();
  return row;
}

/** 상품 Q&A */
/** 질문과 답변, 작성자 이름(가림)을 읽는다. 구조는 listReviews와 같다. */
export async function listQuestions(db: Db, productId: string) {
  const rows = await db
    .select({
      id: questions.id,
      body: questions.body,
      answer: questions.answer,
      answeredAt: questions.answeredAt,
      createdAt: questions.createdAt,
      userName: users.name,
    })
    .from(questions)
    .innerJoin(users, eq(users.id, questions.userId))
    .where(eq(questions.productId, productId))
    .orderBy(desc(questions.createdAt))
    // 최신 질문부터 50개까지
    .limit(50);
  return rows.map(({ userName, ...row }) => ({ ...row, author: maskName(userName) }));
}

/** 질문을 남긴다. */
export async function createQuestion(db: Db, input: { productId: string; userId: number; body: string }) {
  const [row] = await db.insert(questions).values(input).returning();
  return row;
}

/** 어드민용: 답변을 기다리는 질문을 먼저 */
export async function listQuestionsForAdmin(db: Db) {
  return (
    db
      .select({
        id: questions.id,
        productId: questions.productId,
        body: questions.body,
        answer: questions.answer,
        createdAt: questions.createdAt,
        userName: users.name,
      })
      .from(questions)
      .innerJoin(users, eq(users.id, questions.userId))
      // 답변이 없는 질문(answer가 null)을 앞에 두고, 그 안에서는 최신 순으로 정렬한다.
      .orderBy(sql`${questions.answer} is not null`, desc(questions.createdAt))
      // 어드민 화면이 느려지지 않게 200개까지만 읽는다.
      .limit(200)
  );
}

/** 질문에 답변을 달고 답변 시각을 지금으로 적는다. */
export async function answerQuestion(db: Db, id: number, answer: string) {
  const [row] = await db.update(questions).set({ answer, answeredAt: new Date() }).where(eq(questions.id, id)).returning();
  return row;
}

/** 1:1 문의 */
/** 문의를 남긴다. 분류(category)는 정해진 값만 받는다. */
export async function createInquiry(db: Db, input: { userId: number; category: InquiryCategory; title: string; body: string }) {
  const [row] = await db.insert(inquiries).values(input).returning();
  return row;
}

/** 내 문의 목록을 최신 순으로 읽는다. */
export async function listInquiriesByUser(db: Db, userId: number) {
  return db.select().from(inquiries).where(eq(inquiries.userId, userId)).orderBy(desc(inquiries.createdAt));
}

/** 어드민용: 문의와 작성자 이름·이메일을 읽는다. */
export async function listInquiriesForAdmin(db: Db) {
  return (
    db
      .select({
        id: inquiries.id,
        category: inquiries.category,
        title: inquiries.title,
        body: inquiries.body,
        answer: inquiries.answer,
        createdAt: inquiries.createdAt,
        userName: users.name,
        userEmail: users.email,
      })
      .from(inquiries)
      .innerJoin(users, eq(users.id, inquiries.userId))
      // 답변이 없는 문의를 먼저, 그 안에서는 오래된 것부터 정렬한다(먼저 온 문의를 먼저 처리).
      .orderBy(sql`${inquiries.answer} is not null`, asc(inquiries.createdAt))
      .limit(200)
  );
}

/** 문의에 답변을 달고 답변 시각을 지금으로 적는다. */
export async function answerInquiry(db: Db, id: number, answer: string) {
  const [row] = await db.update(inquiries).set({ answer, answeredAt: new Date() }).where(eq(inquiries.id, id)).returning();
  return row;
}

/** 답변이 없는 질문과 문의의 개수(어드민 알림 배지) */
export async function countUnanswered(db: Db) {
  // 두 개수를 동시에 센다.
  const [[q], [i]] = await Promise.all([
    db
      .select({ value: sql<number>`count(*)::int` })
      .from(questions)
      .where(isNull(questions.answer)),
    db
      .select({ value: sql<number>`count(*)::int` })
      .from(inquiries)
      .where(isNull(inquiries.answer)),
  ]);
  // 질문 수와 문의 수를 함께 돌려준다.
  return { questions: q.value, inquiries: i.value };
}
