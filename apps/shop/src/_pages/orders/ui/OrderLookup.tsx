// 폼 상태를 쓰는 클라이언트 컴포넌트
"use client";

// 고유 id·상태 훅과 폼 이벤트 타입
import { useId, useState, type FormEvent } from "react";
import { formatPrice } from "@mfg/catalog";
// 서버 액션, 상태 이름, 타임라인, 주문 요약 타입
import { lookupOrderAction, orderStatusLabel, OrderTimeline, type OrderSummary } from "@/entities/order";
// 서버 액션 호출 도우미와 중복 제출 잠금
import { callAction, useSubmitLock } from "@/shared/lib";
import { TextField } from "@/shared/ui";

/** 조회 상태: 대기, 조회 중, 찾음, 없음, 오류 */
type LookupState =
  { kind: "idle" } | { kind: "loading" } | { kind: "found"; order: OrderSummary } | { kind: "missing" } | { kind: "error"; message: string };

/** 비회원 주문 조회. 주문 번호와 받는 분 이름이 모두 맞아야 보여준다. */
export function OrderLookup() {
  // 현재 조회 상태(처음에는 대기)
  const [state, setState] = useState<LookupState>({ kind: "idle" });
  // 결과 영역 id(고정 id를 쓰지 않는다)
  const resultId = useId();
  // 중복 제출 잠금
  const lock = useSubmitLock();

  // 폼을 제출하면
  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // 이미 잠겨 있으면(연타) 무시한다.
    if (!lock.tryLock()) return;
    // 주문 번호와 이름을 읽어
    const data = new FormData(event.currentTarget);
    // 조회 중으로 바꾸고
    setState({ kind: "loading" });
    // 서버에서 조회한다.
    const result = await callAction(() => lookupOrderAction(String(data.get("orderId") ?? ""), String(data.get("buyerName") ?? "")));
    // 잠금을 푼다.
    lock.release();
    // 요청이 실패하면 오류, 성공하면 결과 유무에 따라 찾음·없음으로 바꾼다.
    if (!result.ok) setState({ kind: "error", message: result.message });
    else setState(result.data ? { kind: "found", order: result.data } : { kind: "missing" });
  }

  return (
    <div className="grid gap-10 lg:grid-cols-2">
      {/* 폼은 결과 영역을 설명으로 연결한다. */}
      <form onSubmit={onSubmit} className="flex max-w-md flex-col gap-4" aria-describedby={resultId}>
        <TextField id="orderId" label="주문 번호" placeholder="MFG-261107-000000" autoComplete="off" required />
        <TextField id="buyerName" label="받는 분 이름" autoComplete="name" required />
        {/* 조회 중에는 버튼을 비활성화한다. */}
        <button
          type="submit"
          disabled={state.kind === "loading"}
          className="min-h-12 rounded-md bg-cream px-6 font-medium text-ink hover:bg-white disabled:cursor-wait disabled:opacity-60"
        >
          {state.kind === "loading" ? "조회 중…" : "조회하기"}
        </button>
      </form>

      {/* 결과 영역(role="status")은 항상 두고 내용만 바꾼다. */}
      <div id={resultId} role="status">
        {/* 일치하는 주문이 없을 때 */}
        {state.kind === "missing" && <p className="text-brand">일치하는 주문이 없습니다. 주문 번호와 이름을 다시 확인해 주세요.</p>}
        {/* 오류가 났을 때 */}
        {state.kind === "error" && <p className="text-brand">{state.message}</p>}
        {/* 찾았을 때: 번호, 상태, 진행 타임라인, 상품 줄, 합계 */}
        {state.kind === "found" && (
          <section aria-label="조회 결과" className="flex flex-col gap-3">
            <p className="mono-label">[{state.order.id}]</p>
            <p className="font-display text-3xl">{orderStatusLabel[state.order.status]}</p>
            <OrderTimeline events={state.order.events ?? []} assembly={Boolean(state.order.assembly)} />
            <ul className="flex flex-col gap-1 text-sm">
              {state.order.lines.map((line) => (
                <li key={line.name} className="flex justify-between gap-3">
                  <span className="text-mute-100">
                    {line.name} × {line.quantity}
                  </span>
                  <span className="font-mono tabular-nums">{formatPrice(line.price * line.quantity)}</span>
                </li>
              ))}
            </ul>
            <p className="font-mono tabular-nums">합계 {formatPrice(state.order.total)}</p>
          </section>
        )}
      </div>
    </div>
  );
}
