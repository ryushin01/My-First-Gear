// 클라이언트 컴포넌트
"use client";

// 상태·전환 훅
import { useState, useTransition } from "react";
// 장바구니 담기
import { addToCart } from "@/entities/cart";
// 서버 액션 호출 도우미와 중복 제출 잠금
import { callAction, useSubmitLock } from "@/shared/lib";
// 재입고 알림 신청·취소 서버 액션
import { toggleRestockAction } from "../api/actions";
// 재입고 수 다시 받기
import { refreshRestockedCount } from "../model/refreshRestocked";

/**
 * 마이페이지 재입고 목록에서 다시 들어온 상품을 바로 담는다. 담으면 그 상품의 재입고 알림을 마쳐 머리글 알림도 줄인다.
 * 알림을 지우지 못해도(연결 끊김) 장바구니에는 담는다.
 */
export function RestockCartButton({ productId, productName }: { productId: string; productName: string }) {
  // 안내 문구
  const [message, setMessage] = useState("");
  // 이미 담았는지
  const [done, setDone] = useState(false);
  // 서버 요청이 진행 중인지
  const [pending, startTransition] = useTransition();
  // 중복 제출 잠금
  const lock = useSubmitLock();

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        // 진행 중이거나 이미 담았으면 비활성화한다.
        disabled={pending || done}
        onClick={() => {
          // 이미 잠겨 있으면(연타) 무시한다.
          if (!lock.tryLock()) return;
          // 먼저 장바구니에 담는다.
          addToCart(productId);
          // 서버에서 이 상품의 재입고 알림을 끈다.
          startTransition(async () => {
            const result = await callAction(() => toggleRestockAction(productId, false));
            // 이미 담았다고 표시하고
            setDone(true);
            // 알림이 꺼졌으면 머리글의 재입고 수를 다시 받는다.
            if (result.ok) void refreshRestockedCount();
            // 결과에 따라 안내 문구를 정한다(알림을 못 꺼도 담은 것은 알린다).
            setMessage(result.ok ? `${productName}을(를) 장바구니에 담고 재입고 알림을 마쳤습니다.` : `${productName}을(를) 장바구니에 담았습니다.`);
          });
        }}
        className="min-h-11 rounded-md border border-white/30 px-4 text-sm hover:border-white disabled:opacity-60"
      >
        {/* 보조기기에는 상품 이름을 덧붙여 읽힌다. */}
        장바구니 담기<span className="sr-only">: {productName}</span>
      </button>
      {/* 안내 영역(role="status")은 항상 두고 내용만 바꾼다. */}
      <p role="status" className="text-sm text-mute-100">
        {message}
      </p>
    </div>
  );
}
