// 서버 액션 상태를 쓰는 클라이언트 컴포넌트
"use client";

// 폼 액션 상태 훅
import { useActionState } from "react";
// 중복 제출 잠금
import { useActionFormLock } from "@/shared/lib";
// 주문 취소 서버 액션
import { cancelOrderAction } from "../api/orderActions";

/**
 * 회원 주문 취소. 취소에 성공하면 버튼은 사라지지만 결과 안내는 남도록 항상 그려 둔다.
 * (cancellable이 false여도 컴포넌트를 유지해 상태가 지워지지 않게 한다)
 */
export function CancelOrderButton({ orderId, cancellable }: { orderId: string; cancellable: boolean }) {
  // 액션 결과 상태와 진행 중 여부
  const [state, action, pending] = useActionState(cancelOrderAction, null);
  // 제출 중 다시 제출하지 못하게 잠근다.
  const guardSubmit = useActionFormLock(state);
  // 취소할 수 없는 상태면 버튼 대신 결과 안내만 남긴다.
  if (!cancellable) {
    return state ? (
      <p role="status" className={`text-xs ${state.ok ? "text-[#3cb371]" : "text-brand"}`}>
        {state.message}
      </p>
    ) : null;
  }
  return (
    <form
      // 폼 제출은 서버 액션으로 보낸다.
      action={action}
      onSubmit={(event) => {
        // 실수로 누르지 않게 한 번 더 확인한다.
        if (!window.confirm(`${orderId} 주문을 취소할까요?`)) {
          // 취소를 거절하면 제출하지 않는다.
          event.preventDefault();
          return;
        }
        guardSubmit(event);
      }}
      className="flex flex-col gap-1"
    >
      {/* 어느 주문인지 숨겨 보낸다. */}
      <input type="hidden" name="orderId" value={orderId} />
      <button
        type="submit"
        // 진행 중에는 비활성화한다.
        disabled={pending}
        className="min-h-11 w-fit rounded-md border border-white/30 px-3 text-sm hover:border-white disabled:opacity-60"
      >
        {/* 진행 중에는 "취소 중…" */}
        {pending ? "취소 중…" : "주문 취소"}
        {/* 보조기기에는 주문 번호를 덧붙여 읽힌다. */}
        <span className="sr-only">: {orderId}</span>
      </button>
      {/* 결과 안내(role="status")는 항상 두고 내용만 바꾼다. */}
      <p role="status" className={`text-xs ${state?.ok ? "text-[#3cb371]" : "text-brand"}`}>
        {state?.message ?? ""}
      </p>
    </form>
  );
}
