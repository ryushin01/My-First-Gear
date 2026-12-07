// 후기·질문 목록의 정적 데모판(*.demo.tsx)
// 브라우저에서 도는 클라이언트 컴포넌트
"use client";

// 정적 데모 빌드: 후기·질문은 브라우저 DB에 있으므로 원래 목록(CommunityLists.tsx)을 브라우저에서 돌려 그린다.
// 서버 컴포넌트를 브라우저에서 그리는 훅
import { useClientRender } from "@mfg/hooks";
// 원래 목록 컴포넌트
import * as lists from "./CommunityLists";

/** 그리는 동안 보일 문구 */
const loading = <p className="text-sm text-mute-200">불러오는 중…</p>;

/** 후기 목록 */
export function ReviewList({ productId }: { productId: string }) {
  // 상품 id가 바뀌면 다시 그린다.
  return useClientRender(() => lists.ReviewList({ productId }), productId) ?? loading;
}

/** 질문 목록(후기 목록과 같은 방식) */
export function QuestionList({ productId }: { productId: string }) {
  return useClientRender(() => lists.QuestionList({ productId }), productId) ?? loading;
}
