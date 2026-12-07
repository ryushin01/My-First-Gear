// 요청 때마다 실행되게 하는 Next 함수
import { connection } from "next/server";
// 후기·질문 읽기(캐시)
import { getQuestions, getReviews } from "../api/communityQueries";

/** 상품 후기·질문 목록. 요청 때 DB를 읽는다(정적 데모 빌드는 CommunityLists.demo.tsx가 브라우저에서 그림). */
/** 한국 표준시 날짜 형식 */
const date = new Intl.DateTimeFormat("ko-KR", { dateStyle: "medium", timeZone: "Asia/Seoul" });

/** 후기 목록 */
export async function ReviewList({ productId }: { productId: string }) {
  // 빌드 때 만든 빈 목록이 정적 HTML에 남지 않게 요청 때 렌더링한다 (데이터는 캐시)
  await connection();
  const reviews = await getReviews(productId);
  // 후기가 없으면 안내 문구
  if (reviews.length === 0) return <p className="text-sm text-mute-200">아직 등록된 후기가 없습니다.</p>;
  return (
    <ul className="flex flex-col gap-3">
      {/* 후기마다 한 항목 */}
      {reviews.map((review) => (
        <li key={review.id} className="rounded-md border border-white/10 p-4">
          <p className="flex flex-wrap items-center gap-x-3 font-mono text-xs text-label">
            {/* 별점: 눈으로는 ★☆로 보이고 */}
            <span>
              <span aria-hidden="true">
                {"★".repeat(review.rating)}
                {"☆".repeat(5 - review.rating)}
              </span>
              {/* 보조기기에는 "별점 5점 중 N점"으로 읽힌다. */}
              <span className="sr-only">별점 5점 중 {review.rating}점</span>
            </span>
            {/* 작성자(가린 이름) */}
            <span>{review.author}</span>
            {/* 작성일 */}
            <time dateTime={new Date(review.createdAt).toISOString()}>{date.format(new Date(review.createdAt))}</time>
          </p>
          {/* 후기 내용 */}
          <p className="mt-2 text-sm text-mute-100">{review.body}</p>
        </li>
      ))}
    </ul>
  );
}

/** 질문 목록 */
export async function QuestionList({ productId }: { productId: string }) {
  // 요청 때 렌더링한다.
  await connection();
  const questions = await getQuestions(productId);
  // 질문이 없으면 안내 문구
  if (questions.length === 0) return <p className="text-sm text-mute-200">아직 등록된 질문이 없습니다.</p>;
  return (
    <ul className="flex flex-col gap-3">
      {questions.map((q) => (
        <li key={q.id} className="rounded-md border border-white/10 p-4">
          {/* 질문 작성자와 답변 상태 */}
          <p className="font-mono text-xs text-label">
            Q · {q.author} · {q.answer ? "답변 완료" : "답변 대기"}
          </p>
          {/* 질문 내용 */}
          <p className="mt-2 text-sm">{q.body}</p>
          {/* 답변이 있으면 왼쪽 선과 함께 보인다. */}
          {q.answer && (
            <p className="mt-3 border-l-2 border-brand pl-3 text-sm text-mute-100">
              <span className="font-mono text-xs text-label">A · My First Gear</span>
              <br />
              {q.answer}
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}
