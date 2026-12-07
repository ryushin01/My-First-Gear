// 서버에서만 실행되는 서버 액션 파일
"use server";

// 캐시 태그를 갱신하는 함수
import { updateTag } from "next/cache";
// 상품 존재 확인
import { getProductById } from "@mfg/catalog";
// 후기·질문 작성 질의, 후기 오류 타입, DB 연결
import { CommunityError, createQuestion, createReview, getDb, hasDatabase } from "@mfg/db";
// 서버 액션에서 로그인한 회원 번호 읽기
import { getActionUserId } from "@/entities/member/index.server";
// 판매 정보 캐시 태그
import { MERCH_TAG } from "@/entities/product/index.server";
// 실패했을 때 쓰는 공통 안내
import { ACTION_FAILED_MESSAGE } from "@/shared/lib";
// 오류 방어
import { guardAction } from "@/shared/lib/server";
// 상품별 후기·질문 캐시 태그
import { communityTag } from "./communityQueries";

/** 작성 결과 상태: 성공 여부, 안내, 문제가 있는 칸, 입력값 */
export type CommunityState = { ok: boolean; message: string; field?: string; values?: { body: string; rating?: string } } | null;

/** 작성할 수 있는 상태인지 확인한다: 상품, DB, 로그인. 통과하면 회원 번호, 아니면 실패 상태 */
async function guard(productId: string): Promise<{ userId: number } | CommunityState> {
  // 없는 상품이면 거절
  if (!getProductById(productId)) return { ok: false, message: "상품을 찾지 못했습니다." };
  // DB가 없으면 거절
  if (!hasDatabase()) return { ok: false, message: "지금은 저장할 수 없습니다. 잠시 후 다시 시도해 주세요." };
  const userId = await getActionUserId();
  // 로그인하지 않았으면 거절
  if (userId === null) return { ok: false, message: "로그인한 회원만 쓸 수 있습니다." };
  return { userId };
}

/** 후기를 남기는 서버 액션 */
export async function createReviewAction(_: CommunityState, formData: FormData): Promise<CommunityState> {
  // 상품 id, 별점, 내용(앞뒤 공백 제거)을 읽는다.
  const productId = String(formData.get("productId") ?? "");
  const rating = Number(formData.get("rating"));
  const body = String(formData.get("body") ?? "").trim();
  // 실패하면 입력값을 돌려주려고 모아 둔다.
  const values = { body, rating: rating ? String(rating) : undefined };
  // 별점을 골라야 한다.
  if (!rating) return { ok: false, message: "별점을 골라 주세요.", field: "rating", values };
  // 내용은 5자 이상
  if (body.length < 5) return { ok: false, message: "후기는 5자 이상 써 주세요.", field: "body", values };
  // 예상 못 한 오류는 방어 함수가 실패 상태로 바꾼다.
  return guardAction<CommunityState>(
    "review",
    async () => {
      // 작성할 수 있는 상태가 아니면 그 실패 상태를 돌려준다.
      const checked = await guard(productId);
      if (!checked || !("userId" in checked)) return checked && { ...checked, values };
      // 후기를 저장한다(내용은 1000자까지).
      try {
        await createReview(getDb(), { productId, userId: checked.userId, rating, body: body.slice(0, 1000) });
      } catch (error) {
        // 같은 상품에 이미 후기를 썼다는 식의 안내 오류는 그대로 보여 준다.
        if (error instanceof CommunityError) return { ok: false, message: error.message, values };
        // 그 밖의 오류는 위로 올려 방어 함수가 처리한다.
        throw error;
      }
      // 이 상품의 후기 캐시를 갱신하고
      updateTag(communityTag(productId));
      // 평점·후기 수가 바뀌었으니 판매 정보 캐시도 갱신한다.
      updateTag(MERCH_TAG);
      return { ok: true, message: "후기를 등록했습니다." };
    },
    () => ({ ok: false, message: ACTION_FAILED_MESSAGE, values }),
  );
}

/** 질문을 남기는 서버 액션 */
export async function createQuestionAction(_: CommunityState, formData: FormData): Promise<CommunityState> {
  const productId = String(formData.get("productId") ?? "");
  const body = String(formData.get("body") ?? "").trim();
  // 질문은 5자 이상
  if (body.length < 5) return { ok: false, message: "질문은 5자 이상 써 주세요.", field: "body", values: { body } };
  return guardAction<CommunityState>(
    "question",
    async () => {
      // 작성할 수 있는 상태인지 확인한다.
      const checked = await guard(productId);
      if (!checked || !("userId" in checked)) return checked && { ...checked, values: { body } };
      // 질문을 저장하고(1000자까지)
      await createQuestion(getDb(), { productId, userId: checked.userId, body: body.slice(0, 1000) });
      // 이 상품의 캐시를 갱신한다.
      updateTag(communityTag(productId));
      return { ok: true, message: "질문을 등록했습니다. 답변이 달리면 이곳에 보입니다." };
    },
    () => ({ ok: false, message: ACTION_FAILED_MESSAGE, values: { body } }),
  );
}
