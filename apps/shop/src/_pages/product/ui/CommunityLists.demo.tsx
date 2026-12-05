"use client";

// 정적 데모 빌드: 후기·질문은 브라우저 DB에 있으므로 원래 목록(CommunityLists.tsx)을 브라우저에서 돌려 그린다.
import { useClientRender } from "@mfg/hooks";
import * as lists from "./CommunityLists";

const loading = <p className="text-sm text-mute-200">불러오는 중…</p>;

export function ReviewList({ productId }: { productId: string }) {
  return useClientRender(() => lists.ReviewList({ productId }), productId) ?? loading;
}

export function QuestionList({ productId }: { productId: string }) {
  return useClientRender(() => lists.QuestionList({ productId }), productId) ?? loading;
}
