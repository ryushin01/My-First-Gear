// 서버 액션 상태를 쓰는 클라이언트 컴포넌트
"use client";

// 폼 액션 상태 훅
import { useActionState } from "react";
// 중복 제출 잠금
import { useActionFormLock } from "@/shared/lib";
// 결과 안내와 제출 버튼
import { ActionMessage, SubmitButton } from "@/shared/ui";
// 주문 상태 변경 서버 액션
import { updateOrderStatusAction } from "../api/actions";
// 상태 선택지({값, 이름} 목록)
import { orderStatusOptions } from "../model/labels";

/** 주문 한 건의 상태를 바꾸는 폼(주문 목록의 행과 상세 화면에서 쓴다). */
export function OrderStatusForm({ orderId, status }: { orderId: string; status: string }) {
  // 액션 결과를 상태로 받는다.
  const [state, action] = useActionState(updateOrderStatusAction, null);
  // 제출 중 다시 제출하지 못하게 잠근다.
  const guardSubmit = useActionFormLock(state);
  // 고정 id를 쓰지 않으려고 주문 번호로 선택 상자 id를 만든다.
  // 취소한 주문은 재고가 이미 돌아가 다시 바꿀 수 없다(서버도 막는다). 방금 취소한 결과 안내는 남겨 둔다.
  const selectId = `status-${orderId}`;
  if (status === "cancelled") {
    return (
      <div>
        <p className="is-size-7 has-text-grey-dark">취소한 주문이라 바꿀 수 없습니다.</p>
        <ActionMessage state={state} />
      </div>
    );
  }
  return (
    <form action={action} onSubmit={guardSubmit}>
      {/* 어느 주문인지 숨겨 보낸다. */}
      <input type="hidden" name="orderId" value={orderId} />
      <div className="field has-addons mb-0">
        <div className="control">
          {/* 선택 상자 레이블은 화면에는 숨기고 보조기기에만 읽힌다. */}
          <label className="is-sr-only" htmlFor={selectId}>
            {orderId} 상태
          </label>
          <div className="select is-small">
            <select id={selectId} name="status" defaultValue={status}>
              {/* 상태 선택지를 진행 순서대로 그린다. */}
              {orderStatusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="control">
          <SubmitButton className="is-small is-link">
            {/* 버튼 글자는 "변경"이지만 보조기기에는 주문 번호를 덧붙여 읽힌다. */}
            변경<span className="is-sr-only">: {orderId}</span>
          </SubmitButton>
        </div>
      </div>
      <ActionMessage state={state} />
    </form>
  );
}
