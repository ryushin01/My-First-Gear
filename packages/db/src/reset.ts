// 공개 데모의 매일 초기화(크론)가 쓰는 함수.
import { sql } from "drizzle-orm";
import type { Db } from "./client";
import { seedMerch } from "./merch";
import { consultRequests, loginAttempts, orders, productMerch, questions, reviews, users } from "./schema";
import { SEED_MEMBERS, SEED_QUESTIONS, SEED_REVIEWS } from "./seed";

/** 데모 데이터를 처음 상태로 되돌린다. 주문, 상담, 회원(과 그 후기·문의·찜·견적)을 지우고 판매 정보와 시드 회원·후기·질문을 다시 넣는다. */
export async function resetDemoData(db: Db) {
  // 트랜잭션: 중간에 실패하면 전부 되돌려 반쯤 지워진 상태가 남지 않는다.
  await db.transaction(async (tx) => {
    await tx.delete(orders);
    await tx.delete(consultRequests);
    await tx.delete(loginAttempts);
    // 후기·질문·문의·찜·견적·세션·장바구니 동기화·재입고 알림은 cascade로 함께 지워진다.
    await tx.delete(users);
    await tx.delete(productMerch);
    await tx.insert(productMerch).values(seedMerch());
    await tx.insert(users).values(SEED_MEMBERS);
    // id를 직접 넣었으므로 자동 증가 번호를 최대값에 맞춘다.
    await tx.execute(sql`select setval(pg_get_serial_sequence('users', 'id'), (select max(id) from users))`);
    await tx.insert(reviews).values(SEED_REVIEWS);
    // 답변이 있는 질문은 답변 시각을 지금으로 한다.
    await tx.insert(questions).values(SEED_QUESTIONS.map((q) => ({ ...q, answeredAt: q.answer ? new Date() : null })));
  });
}
