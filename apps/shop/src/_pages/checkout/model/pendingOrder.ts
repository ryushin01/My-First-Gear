// 브라우저 저장소를 읽는 클라이언트 모듈
"use client";

// 외부 저장소 구독 훅
import { useSyncExternalStore } from "react";
// 결제 수단 목록과 주문 요청 타입
import { paymentMethods, type PlaceOrderRequest } from "@/entities/order";

/**
 * 결과를 모르는 결제 요청(응답이 끊김, 커밋 뒤 오류)을 이 탭에 남겨 둔다.
 * 새로 고쳐도 같은 요청(같은 제출 번호·같은 내용)으로 결과를 확인해, 주문이 두 번 생기지 않게 한다.
 */
/** 저장소 키(이 탭의 임시 저장소) */
const KEY = "mfg:checkout:pending";
/** 값이 바뀌면 알릴 구독자들 */
const listeners = new Set<() => void>();
/** 마지막으로 읽은 글자와 해석한 요청(같은 글자면 다시 해석하지 않는다). */
let cache: { raw: string | null; value: PlaceOrderRequest | null } = { raw: null, value: null };

/** 남겨 둔 요청의 모양을 검사한다. 다르면 버린다. */
function parse(raw: string | null): PlaceOrderRequest | null {
  try {
    // JSON으로 읽어
    const value: unknown = JSON.parse(raw ?? "null");
    // 객체가 아니면 버린다.
    if (typeof value !== "object" || value === null) return null;
    const request = value as PlaceOrderRequest;
    // 줄이 하나 이상이고 모두 상품 id와 양의 정수 수량을 가졌는지
    const linesOk =
      Array.isArray(request.lines) &&
      request.lines.length > 0 &&
      request.lines.every((l) => typeof l?.itemId === "string" && Number.isInteger(l?.quantity) && l.quantity > 0);
    // 구매자 정보 다섯 칸이 모두 문자열인지
    const buyerOk = (["name", "phone", "email", "address", "memo"] as const).every((key) => typeof request.buyer?.[key] === "string");
    // 결제 수단이 알려진 값이고 제출 번호가 있는지까지 확인해 모두 맞아야 쓴다.
    const ok = linesOk && buyerOk && paymentMethods.some((m) => m.value === request.payment) && typeof request.submissionId === "string";
    return ok ? request : null;
  } catch {
    // 해석에 실패해도 버린다.
    return null;
  }
}

/** 저장된 요청을 읽는다. */
function read(): PlaceOrderRequest | null {
  let raw: string | null = null;
  try {
    // 이 탭의 임시 저장소에서 읽고
    raw = window.sessionStorage.getItem(KEY);
  } catch {
    // 저장소를 못 쓰면 이번 화면의 값만 쓴다.
    return cache.value;
  }
  // 글자가 바뀌었을 때만 다시 해석한다.
  if (raw !== cache.raw) cache = { raw, value: parse(raw) };
  return cache.value;
}

/** 구독을 시작하고 해제 함수를 돌려준다. */
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** 결과를 모르는 요청 훅. 서버 렌더링에서는 없다. */
export function usePendingOrder(): PlaceOrderRequest | null {
  return useSyncExternalStore(subscribe, read, () => null);
}

/** 결과를 모르는 요청을 남기거나(request) 지운다(null). */
export function rememberPendingOrder(request: PlaceOrderRequest | null) {
  // 글자로 바꿔 메모리에 먼저 두고
  const raw = request ? JSON.stringify(request) : null;
  cache = { raw, value: request };
  // 저장소에도 적거나 지운다.
  try {
    if (raw) window.sessionStorage.setItem(KEY, raw);
    else window.sessionStorage.removeItem(KEY);
  } catch {
    // 저장하지 못해도 이번 화면에서는 잠금이 유지된다.
  }
  // 구독자에게 알린다.
  listeners.forEach((listener) => listener());
}
