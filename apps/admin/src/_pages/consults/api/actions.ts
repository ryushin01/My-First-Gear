// 서버에서만 실행되는 서버 액션 파일
"use server";

// 화면 캐시를 갱신하는 함수
import { revalidatePath } from "next/cache";
// 값이 목록 안에 있는지 검사하는 타입 가드(as 단언 대신)
import { isOneOf } from "@mfg/catalog";
// 상담 상태 목록, DB 연결, 상태 변경 질의
import { consultStatuses, getDb, updateConsultStatus } from "@mfg/db";
// 실패했을 때 쓰는 공통 안내
import { ACTION_FAILED_MESSAGE } from "@/shared/lib";
// 어드민 확인, 오류 방어
import { guardAction, isAdmin, NOT_ADMIN_MESSAGE } from "@/shared/lib/server";
// 액션 결과 타입
import type { ActionState } from "@/shared/ui";

/** 상담 신청의 상태를 바꾸는 서버 액션 */
export async function updateConsultStatusAction(_: ActionState, formData: FormData): Promise<ActionState> {
  // 어드민이 아니면 먼저 거절한다(심층 방어).
  if (!(await isAdmin())) return { ok: false, message: NOT_ADMIN_MESSAGE };
  // 폼에서 번호와 상태를 읽어
  const id = Number(formData.get("id"));
  const status = formData.get("status");
  // 번호가 정수가 아니거나 상태가 허용 목록에 없으면 거절한다.
  if (!Number.isInteger(id) || !isOneOf(consultStatuses, status)) return { ok: false, message: "잘못된 요청입니다." };
  // 예상 못 한 오류는 방어 함수가 실패 상태로 바꾼다.
  return guardAction<ActionState>(
    "consult-status",
    async () => {
      // 상태를 바꾸고
      const row = await updateConsultStatus(getDb(), id, status);
      // 그 상담이 없으면 안내한다.
      if (!row) return { ok: false, message: "상담 신청을 찾지 못했습니다." };
      // 상담 화면과 대시보드(미처리 건수)를 새로 그린다.
      revalidatePath("/consults");
      revalidatePath("/");
      return { ok: true, message: "상태를 바꿨습니다." };
    },
    // 오류가 나면 공통 실패 안내를 돌려준다.
    () => ({ ok: false, message: ACTION_FAILED_MESSAGE }),
  );
}
