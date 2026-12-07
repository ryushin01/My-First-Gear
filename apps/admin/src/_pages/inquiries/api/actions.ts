// 서버에서만 실행되는 서버 액션 파일
"use server";

// 화면 캐시를 갱신하는 함수
import { revalidatePath } from "next/cache";
// 답변 달기 질의와 DB 연결
import { answerInquiry, answerQuestion, getDb } from "@mfg/db";
// 쇼핑몰 캐시 갱신 요청
import { revalidateShop } from "@/shared/api";
// 실패했을 때 쓰는 공통 안내
import { ACTION_FAILED_MESSAGE } from "@/shared/lib";
// 어드민 확인, 오류 방어
import { guardAction, isAdmin, NOT_ADMIN_MESSAGE } from "@/shared/lib/server";
// 액션 결과 타입
import type { ActionState } from "@/shared/ui";

/** 폼에서 번호와 답변(앞뒤 공백 제거)을 읽는다. */
function readAnswer(formData: FormData) {
  return { id: Number(formData.get("id")), answer: String(formData.get("answer") ?? "").trim() };
}

/** 1:1 문의에 답변을 다는 서버 액션 */
export async function answerInquiryAction(_: ActionState, formData: FormData): Promise<ActionState> {
  // 어드민이 아니면 먼저 거절한다.
  if (!(await isAdmin())) return { ok: false, message: NOT_ADMIN_MESSAGE };
  const { id, answer } = readAnswer(formData);
  // 번호가 정수가 아니면 거절한다.
  if (!Number.isInteger(id)) return { ok: false, message: "잘못된 요청입니다." };
  // 답변이 너무 짧으면(2자 미만) 입력값을 돌려주며 안내한다.
  if (answer.length < 2) return { ok: false, message: "답변을 입력해 주세요.", values: { answer } };
  return guardAction<ActionState>(
    "answer-inquiry",
    async () => {
      // 답변은 2000자까지만 저장한다.
      const row = await answerInquiry(getDb(), id, answer.slice(0, 2000));
      // 문의가 없으면 안내한다.
      if (!row) return { ok: false, message: "문의를 찾지 못했습니다." };
      // 문의 목록과 대시보드(답변 대기 수)를 새로 그린다.
      revalidatePath("/inquiries");
      revalidatePath("/");
      return { ok: true, message: "답변을 등록했습니다." };
    },
    // 오류가 나도 입력한 답변은 돌려준다.
    () => ({ ok: false, message: ACTION_FAILED_MESSAGE, values: { answer } }),
  );
}

/** 상품 질문에 답변을 다는 서버 액션(구조는 위와 같다). */
export async function answerQuestionAction(_: ActionState, formData: FormData): Promise<ActionState> {
  if (!(await isAdmin())) return { ok: false, message: NOT_ADMIN_MESSAGE };
  const { id, answer } = readAnswer(formData);
  if (!Number.isInteger(id)) return { ok: false, message: "잘못된 요청입니다." };
  if (answer.length < 2) return { ok: false, message: "답변을 입력해 주세요.", values: { answer } };
  return guardAction<ActionState>(
    "answer-question",
    async () => {
      const row = await answerQuestion(getDb(), id, answer.slice(0, 2000));
      if (!row) return { ok: false, message: "질문을 찾지 못했습니다." };
      revalidatePath("/inquiries");
      revalidatePath("/");
      // 질문 답변은 쇼핑몰 상품 페이지에 보이므로 그 상품의 커뮤니티 캐시도 비운다.
      await revalidateShop([`community:${row.productId}`]);
      return { ok: true, message: "답변을 등록했습니다. 쇼핑몰 상품 페이지에 반영됩니다." };
    },
    () => ({ ok: false, message: ACTION_FAILED_MESSAGE, values: { answer } }),
  );
}
