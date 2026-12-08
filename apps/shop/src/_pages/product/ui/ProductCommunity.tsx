// 로딩 중 자리를 위한 Suspense
import { Suspense } from "react";
// 후기·질문 목록
import { QuestionList, ReviewList } from "./CommunityLists";
// 후기·질문 작성 폼
import { QuestionForm, ReviewForm } from "./CommunityForms";

/** 목록을 불러오는 동안 보일 문구 */
const loading = <p className="text-sm text-mute-200">불러오는 중…</p>;

/** 상품 상세 아래의 후기와 Q&A */
export function ProductCommunity({ productId, reviewCount }: { productId: string; reviewCount: number }) {
  // 좁은 화면에서는 위아래, 넓은 화면에서는 두 칸으로 나눈다.
  return (
    <div className="grid gap-10 border-t border-white/10 pt-10 lg:grid-cols-2">
      {/* 후기 구역(상품마다 다른 id로 제목과 연결) */}
      <section aria-labelledby={`${productId}-reviews`} className="flex flex-col gap-4">
        <h2 id={`${productId}-reviews`} className="font-display text-3xl">
          후기
        </h2>
        {/* 카탈로그의 누적 후기 수와, 아래는 회원이 남긴 후기임을 알린다. */}
        <p className="font-mono text-xs text-label">누적 후기 {reviewCount.toLocaleString("ko-KR")}개 중 회원 후기</p>
        {/* 후기 목록은 불러오는 동안 문구를 보인다. */}
        <Suspense fallback={loading}>
          <ReviewList productId={productId} />
        </Suspense>
        {/* 후기 작성 폼 */}
        <ReviewForm productId={productId} />
      </section>
      {/* Q&A 구역 */}
      <section aria-labelledby={`${productId}-qna`} className="flex flex-col gap-4">
        <h2 id={`${productId}-qna`} className="font-display text-3xl">
          Q&amp;A
        </h2>
        {/* 질문 목록 */}
        <Suspense fallback={loading}>
          <QuestionList productId={productId} />
        </Suspense>
        {/* 질문 작성 폼 */}
        <QuestionForm productId={productId} />
      </section>
    </div>
  );
}
