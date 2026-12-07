// 서버에서만 실행되는 서버 액션 파일
"use server";

// 찜 질의와 DB 연결
import { getDb, hasDatabase, isWished, toggleWish } from "@mfg/db";
// 상품 존재 확인
import { getProductById } from "@mfg/catalog";
// 서버 액션에서 로그인한 회원 번호 읽기
import { getActionUserId } from "@/entities/member/index.server";

/** 이 상품을 찜했는지 읽는다. 로그인하지 않았거나 DB가 없으면 null */
export async function getWishAction(productId: string): Promise<boolean | null> {
  const userId = await getActionUserId();
  if (userId === null || !hasDatabase()) return null;
  return isWished(getDb(), userId, productId);
}

/** 찜을 켜고 끈다. */
export async function toggleWishAction(productId: string): Promise<{ ok: boolean; wished?: boolean; message?: string }> {
  // 없는 상품이면 거절한다.
  if (!getProductById(productId)) return { ok: false, message: "상품을 찾지 못했습니다." };
  const userId = await getActionUserId();
  // 로그인한 회원만 찜할 수 있다.
  if (userId === null) return { ok: false, message: "로그인한 회원만 찜할 수 있습니다." };
  // DB가 없으면 거절한다.
  if (!hasDatabase()) return { ok: false, message: "지금은 저장할 수 없습니다." };
  // 바뀐 결과(찜함 여부)를 돌려준다.
  return { ok: true, wished: await toggleWish(getDb(), userId, productId) };
}
