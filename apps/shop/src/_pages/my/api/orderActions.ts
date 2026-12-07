// 서버에서만 실행되는 서버 액션 파일
"use server";

// 캐시를 갱신하는 함수(경로, 태그)
import { revalidatePath, updateTag } from "next/cache";
// 회원의 주문 취소 질의와 DB 연결
import { cancelOrderByUser, getDb, hasDatabase } from "@mfg/db";
// 서버 액션에서 로그인한 회원 번호 읽기
import { getActionUserId } from "@/entities/member/index.server";
// 판매 정보 캐시 태그
import { MERCH_TAG } from "@/entities/product/index.server";
// 실패했을 때 쓰는 공통 안내
import { ACTION_FAILED_MESSAGE } from "@/shared/lib";
// 오류 방어
import { guardAction } from "@/shared/lib/server";

/** 취소 결과 상태(처음에는 null) */
type CancelState = { ok: boolean; message: string } | null;

/** 회원이 자기 주문을 취소하는 서버 액션 */
export async function cancelOrderAction(_: CancelState, formData: FormData): Promise<CancelState> {
  // 예상 못 한 오류는 방어 함수가 실패 상태로 바꾼다.
  return guardAction<CancelState>(
    "cancel-order",
    async () => {
      // 로그인한 회원 번호를 읽고
      const userId = await getActionUserId();
      // 로그인하지 않았거나 DB가 없으면 거절한다.
      if (userId === null || !hasDatabase()) return { ok: false, message: "로그인한 회원만 주문을 취소할 수 있습니다." };
      // 본인의 주문만 취소한다(회원 번호도 함께 넘긴다).
      const result = await cancelOrderByUser(getDb(), userId, String(formData.get("orderId") ?? ""));
      // 취소되면
      if (result.ok) {
        // 재고가 돌아왔으므로 판매 정보 캐시를 갱신하고
        updateTag(MERCH_TAG);
        // 마이페이지를 새로 그린다.
        revalidatePath("/my");
      }
      // 결과(성공 여부와 안내)를 그대로 돌려준다.
      return result;
    },
    // 오류가 나면 공통 실패 안내를 돌려준다.
    () => ({ ok: false, message: ACTION_FAILED_MESSAGE }),
  );
}
