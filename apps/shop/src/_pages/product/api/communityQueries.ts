// 서버에서만 쓰이게 하는 표시
import "server-only";
// 캐시 수명·태그 지정 함수
import { cacheLife, cacheTag } from "next/cache";
// DB 연결과 후기·질문 질의
import { getDb, hasDatabase, listQuestions, listReviews } from "@mfg/db";

/** 상품별 후기·질문 캐시 태그. 어드민이 답변을 달면 이 태그를 비운다. */
export const communityTag = (productId: string) => `community:${productId}`;

/** 상품의 후기를 읽는다(캐시). */
export async function getReviews(productId: string) {
  // Next 캐시 지시문
  "use cache";
  // 상품별 태그를 붙이고
  cacheTag(communityTag(productId));
  // 수명은 분 단위로 한다.
  cacheLife("minutes");
  // DB가 없으면 빈 목록
  if (!hasDatabase()) return [];
  return listReviews(getDb(), productId);
}

/** 상품의 질문을 읽는다(후기와 같은 방식). */
export async function getQuestions(productId: string) {
  "use cache";
  cacheTag(communityTag(productId));
  cacheLife("minutes");
  if (!hasDatabase()) return [];
  return listQuestions(getDb(), productId);
}
