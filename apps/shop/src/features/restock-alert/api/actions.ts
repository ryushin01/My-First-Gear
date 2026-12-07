// 서버에서만 실행되는 서버 액션 파일
"use server";

// 상품 존재 확인
import { getProductById } from "@mfg/catalog";
// 재입고 신청 질의와 DB 연결
import { cancelRestock, getDb, hasDatabase, hasRestockRequest, requestRestock } from "@mfg/db";
// 서버 액션에서 로그인한 회원 번호 읽기
import { getActionUserId } from "@/entities/member/index.server";
// 다시 들어온 상품 수 세기
import { countRestocked } from "./count";

/** 이 상품에 재입고 알림을 신청했는지 읽는다. 로그인하지 않았거나 DB가 없으면 null */
export async function getRestockAction(productId: string): Promise<boolean | null> {
  const userId = await getActionUserId();
  if (userId === null || !hasDatabase()) return null;
  return hasRestockRequest(getDb(), userId, productId);
}
/** 지금 회원의 다시 들어온 재입고 알림 수. 로그인하지 않았거나 DB가 없으면 null */

export async function getRestockedCountAction(): Promise<number | null> {
  if (!hasDatabase()) return null;
  const userId = await getActionUserId();
  if (userId === null) return null;
  return countRestocked(getDb(), userId);
}

/** 재입고 알림을 신청하거나 취소하는 서버 액션 */
export async function toggleRestockAction(productId: string, on: boolean): Promise<{ ok: boolean; on?: boolean; message: string }> {
  // 없는 상품이면 거절한다.
  const product = getProductById(productId);
  if (!product) return { ok: false, message: "상품을 찾지 못했습니다." };
  // 로그인한 회원만 신청할 수 있다.
  const userId = await getActionUserId();
  if (userId === null) return { ok: false, message: "로그인한 회원만 신청할 수 있습니다." };
  // DB가 없으면 거절한다.
  if (!hasDatabase()) return { ok: false, message: "지금은 저장할 수 없습니다." };
  // 켜기면 신청, 끄기면 취소한다.
  if (on) await requestRestock(getDb(), userId, productId);
  else await cancelRestock(getDb(), userId, productId);
  // 바뀐 결과(켜짐 여부)와 안내를 돌려준다.
  return {
    ok: true,
    on,
    message: on ? `${product.name} 재입고 알림을 신청했습니다. 입고되면 머리글과 마이페이지에 알려 드립니다.` : "재입고 알림을 취소했습니다.",
  };
}
