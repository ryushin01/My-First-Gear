// 브라우저 저장소를 읽는 클라이언트 모듈
"use client";

// 외부 저장소 구독 훅
import { useSyncExternalStore } from "react";
// 로컬 저장소 만들기
import { createLocalStore } from "@/shared/lib";
/** productId에는 상품 id 또는 조립 서비스 id(svc-*)가 들어간다. */

export type CartLine = { productId: string; quantity: number };
/** 한 줄에 담을 수 있는 최대 수량 (회원 동기화 저장과 같다) */

const MAX_QUANTITY = 99;
/**
 * 저장된 장바구니를 정리한다. 배열이 아니면 null(빈 장바구니로 시작), 모양이 다른 줄은 빼고 같은 상품은 첫 줄만 남긴다.
 * 머리글의 수량 표시가 모든 화면에서 읽으므로, 깨진 값이 남으면 사이트 전체가 열리지 않는다.
 */

export function parseCart(value: unknown): CartLine[] | null {
  if (!Array.isArray(value)) return null;
  // 이미 본 상품 id(같은 상품은 첫 줄만 받는다)
  const seen = new Set<string>();
  return value.flatMap((line: unknown) => {
    // 객체가 아니면 버린다.
    if (typeof line !== "object" || line === null) return [];
    const { productId, quantity } = line as Record<string, unknown>;
    // 상품 id가 없거나 이미 본 것이면 버린다.
    if (typeof productId !== "string" || !productId || seen.has(productId)) return [];
    // 수량이 1 이상 정수가 아니면 버린다.
    if (typeof quantity !== "number" || !Number.isInteger(quantity) || quantity < 1) return [];
    seen.add(productId);
    // 수량은 최대 99개로 줄인다.
    return [{ productId, quantity: Math.min(quantity, MAX_QUANTITY) }];
  });
}

/** 장바구니 저장소(처음에는 빈 장바구니) */
const store = createLocalStore<CartLine[]>("mfg:cart", [], parseCart);

/** 장바구니 줄 목록 훅 */
export function useCart(): CartLine[] {
  return useSyncExternalStore(store.subscribe, store.get, store.getServer);
}

/** 담긴 총 수량 훅(머리글 표시용) */
export function useCartCount(): number {
  return useCart().reduce((sum, line) => sum + line.quantity, 0);
}

/** 상품을 담는다. */
export function addToCart(productId: string, quantity = 1) {
  store.set((lines) => {
    const found = lines.find((line) => line.productId === productId);
    // 이미 담긴 상품이면
    // 조립 서비스는 한 번만 담는다.
    if (found) {
      if (productId.startsWith("svc-")) return lines;
      // 일반 상품은 수량을 더한다.
      return lines.map((line) => (line.productId === productId ? { ...line, quantity: line.quantity + quantity } : line));
    }
    // 없으면 새 줄로 추가한다.
    return [...lines, { productId, quantity }];
  });
}

/** 수량을 정한다. 0 이하면 줄을 뺀다. */
export function setQuantity(productId: string, quantity: number) {
  store.set((lines) =>
    quantity <= 0
      ? lines.filter((line) => line.productId !== productId)
      : lines.map((line) => (line.productId === productId ? { ...line, quantity } : line)),
  );
}

/** 장바구니에서 줄을 뺀다. */
export function removeFromCart(productId: string) {
  store.set((lines) => lines.filter((line) => line.productId !== productId));
}
/** 회원 동기화용: 바뀔 때마다 알림을 받고, 현재 값을 읽고, 통째로 바꾼다. */

export const onCartChange = (listener: () => void) => store.subscribe(listener);
export const readCart = () => store.get();
export function replaceCart(lines: CartLine[]) {
  store.set(lines);
}

/** 장바구니를 모두 비운다. */
export function clearCart() {
  store.set([]);
}
