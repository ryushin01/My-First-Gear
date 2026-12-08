// 클릭 상태를 쓰는 클라이언트 컴포넌트
"use client";

// 담았는지 상태를 위한 훅
import { useState } from "react";
// 장바구니 담기 함수
import { addToCart } from "@/entities/cart";

/** 버튼 속성: 상품 id·이름, 품절 여부 */
type AddToCartButtonProps = { productId: string; productName: string; disabled?: boolean };

/** 장바구니 담기 버튼. 누르면 담고 결과를 안내 영역에 알린다. */
export function AddToCartButton({ productId, productName, disabled }: AddToCartButtonProps) {
  // 담았는지 여부
  const [added, setAdded] = useState(false);

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        // 품절이면 비활성화한다.
        disabled={disabled}
        onClick={() => {
          // 장바구니에 담고
          addToCart(productId);
          // 안내를 보인다.
          setAdded(true);
        }}
        // 최소 높이 48px, 비활성일 때는 흐린 모양
        className="min-h-12 rounded-md bg-cream px-6 font-medium text-ink transition-colors hover:bg-white disabled:cursor-not-allowed disabled:bg-mute-200/40 disabled:text-ink/70"
      >
        {/* 품절이면 "품절", 아니면 "장바구니 담기" */}
        {disabled ? "품절" : "장바구니 담기"}
      </button>
      {/* 안내 영역(role="status")은 항상 두고 내용만 바꿔 보조기기가 읽게 한다. */}
      <p role="status" className="min-h-5 text-sm text-mute-100">
        {added && `${productName}을(를) 장바구니에 담았습니다.`}
      </p>
    </div>
  );
}
