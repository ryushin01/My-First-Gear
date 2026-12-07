// 장바구니 저장소를 읽는 클라이언트 컴포넌트
"use client";

// 장바구니 수량 훅
import { useCartCount } from "../model/cart";
/** 헤더 장바구니 링크 옆 수량. */

export function CartCount() {
  // 담긴 수량
  const count = useCartCount();
  // 0이면 그리지 않는다.
  if (count === 0) return null;
  return (
    <span className="ml-1 tabular-nums text-brand">
      {/* 숫자는 보이게, "개 담김"은 보조기기에만 읽힌다. */}[{count}]<span className="sr-only">개 담김</span>
    </span>
  );
}
