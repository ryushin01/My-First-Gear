import { Suspense } from "react";
import { QuestionList, ReviewList } from "./CommunityLists";
import { QuestionForm, ReviewForm } from "./CommunityForms";

const loading = <p className="text-sm text-mute-200">불러오는 중…</p>;

/** 상품 상세 아래의 후기와 Q&A */
export function ProductCommunity({ productId, reviewCount }: { productId: string; reviewCount: number }) {
  return (
    <div className="grid gap-10 border-t border-white/10 pt-10 lg:grid-cols-2">
      <section aria-labelledby={`${productId}-reviews`} className="flex flex-col gap-4">
        <h2 id={`${productId}-reviews`} className="font-display text-3xl">
          후기
        </h2>
        <p className="font-mono text-xs text-label">누적 후기 {reviewCount.toLocaleString("ko-KR")}개 중 회원 후기</p>
        <Suspense fallback={loading}>
          <ReviewList productId={productId} />
        </Suspense>
        <ReviewForm productId={productId} />
      </section>
      <section aria-labelledby={`${productId}-qna`} className="flex flex-col gap-4">
        <h2 id={`${productId}-qna`} className="font-display text-3xl">
          Q&amp;A
        </h2>
        <Suspense fallback={loading}>
          <QuestionList productId={productId} />
        </Suspense>
        <QuestionForm productId={productId} />
      </section>
    </div>
  );
}
