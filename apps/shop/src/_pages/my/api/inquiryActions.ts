// 서버에서만 실행되는 서버 액션 파일
"use server";

// 마이페이지를 새로 그리는 함수
import { revalidatePath } from "next/cache";
// 값이 목록 안에 있는지 검사하는 타입 가드
import { isOneOf } from "@mfg/catalog";
// 문의 만들기 질의, DB 연결, 문의 분류 목록
import { createInquiry, getDb, hasDatabase, inquiryCategories } from "@mfg/db";
// 서버 액션에서 로그인한 회원 번호 읽기
import { getActionUserId } from "@/entities/member/index.server";
// 실패했을 때 쓰는 공통 안내
import { ACTION_FAILED_MESSAGE } from "@/shared/lib";
// 오류 방어
import { guardAction } from "@/shared/lib/server";

/** 문의 결과 상태: 성공 여부, 안내, 칸별 오류, 입력값 */
export type InquiryState = { ok: boolean; message: string; errors?: Record<string, string>; values?: Record<string, string> } | null;

/** 1:1 문의를 접수하는 서버 액션 */
export async function createInquiryAction(_: InquiryState, formData: FormData): Promise<InquiryState> {
  // 분류를 읽고 허용 목록에 있을 때만 받는다.
  const rawCategory = String(formData.get("category") ?? "");
  const category = isOneOf(inquiryCategories, rawCategory) ? rawCategory : null;
  // 제목·내용은 앞뒤 공백을 지운다.
  const title = String(formData.get("title") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();
  // 칸별 오류를 모은다.
  const errors: Record<string, string> = {};
  // 분류를 골라야 한다.
  if (!category) errors.category = "문의 유형을 골라 주세요.";
  // 제목은 필수
  if (!title) errors.title = "제목을 입력해 주세요.";
  // 내용은 5자 이상
  if (body.length < 5) errors.body = "문의 내용은 5자 이상 써 주세요.";
  // 실패하면 입력값을 돌려주려고 모아 둔다.
  const values = { category: rawCategory, title, body };
  // 입력에 문제가 있으면 오류와 입력값을 돌려준다.
  if (!category || Object.keys(errors).length) return { ok: false, message: "입력 내용을 확인해 주세요.", errors, values };
  // 예상 못 한 오류는 방어 함수가 실패 상태로 바꾼다.
  return guardAction<InquiryState>(
    "inquiry",
    async () => {
      // 로그인한 회원 번호를 읽고
      const userId = await getActionUserId();
      // 로그인하지 않았으면 거절한다.
      if (userId === null) return { ok: false, message: "로그인한 회원만 문의할 수 있습니다.", values };
      // DB가 없으면 거절한다.
      if (!hasDatabase()) return { ok: false, message: "지금은 저장할 수 없습니다.", values };
      // 제목은 80자, 내용은 2000자까지만 저장한다.
      await createInquiry(getDb(), { userId, category, title: title.slice(0, 80), body: body.slice(0, 2000) });
      // 마이페이지를 새로 그린다.
      revalidatePath("/my");
      return { ok: true, message: "문의를 접수했습니다. 답변이 달리면 아래 목록에 보입니다." };
    },
    // 오류가 나면 공통 실패 안내를 돌려준다.
    () => ({ ok: false, message: ACTION_FAILED_MESSAGE, values }),
  );
}
