// 서버에서만 실행되는 서버 액션 파일
"use server";

// 화면 캐시를 갱신하는 함수
import { revalidatePath } from "next/cache";
// 값이 목록 안에 있는지 검사하는 타입 가드
import { isOneOf } from "@mfg/catalog";
// 주문 상태 목록, DB 연결, 상태 변경 질의
import { getDb, orderStatuses, updateOrderStatus } from "@mfg/db";
// 쇼핑몰 캐시 갱신 요청
import { revalidateShop } from "@/shared/api";
// 실패했을 때 쓰는 공통 안내
import { ACTION_FAILED_MESSAGE } from "@/shared/lib";
// 어드민 확인, 오류 방어
import { guardAction, isAdmin, NOT_ADMIN_MESSAGE } from "@/shared/lib/server";
// 액션 결과 타입
import type { ActionState } from "@/shared/ui";

/** 상태 변경이 거절된 이유별 안내 문구 */
const FAILURE = {
  "not-found": "주문을 찾지 못했습니다.",
  cancelled: "취소한 주문은 상태를 바꿀 수 없습니다. (재고는 이미 돌아갔습니다)",
  same: "이미 그 상태입니다.",
} as const;

/** 주문 상태를 바꾸는 서버 액션 */
export async function updateOrderStatusAction(_: ActionState, formData: FormData): Promise<ActionState> {
  // 어드민이 아니면 먼저 거절한다.
  if (!(await isAdmin())) return { ok: false, message: NOT_ADMIN_MESSAGE };
  // 폼에서 주문 번호와 상태를 읽는다.
  const id = String(formData.get("orderId") ?? "");
  const status = formData.get("status");
  // 허용 목록에 없는 상태는 거절한다.
  if (!isOneOf(orderStatuses, status)) return { ok: false, message: "알 수 없는 상태입니다." };
  return guardAction<ActionState>(
    "order-status",
    async () => {
      // 상태를 바꾸고
      const result = await updateOrderStatus(getDb(), id, status);
      // 거절되면 이유에 맞는 안내를 돌려준다.
      if (!result.ok) return { ok: false, message: FAILURE[result.reason] };
      // 주문 목록과 상세, 대시보드를 새로 그린다.
      revalidatePath("/orders");
      revalidatePath(`/orders/${id}`);
      revalidatePath("/");
      // 취소하면 재고가 돌아오므로 쇼핑몰의 판매 정보 캐시도 비운다.
      if (status === "cancelled") await revalidateShop();
      // 취소와 일반 변경의 완료 안내가 다르다.
      return { ok: true, message: status === "cancelled" ? `${id}을(를) 취소하고 재고를 돌려놓았습니다.` : `${id} 상태를 바꿨습니다.` };
    },
    // 오류가 나면 공통 실패 안내를 돌려준다.
    () => ({ ok: false, message: ACTION_FAILED_MESSAGE }),
  );
}
