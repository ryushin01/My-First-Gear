// 주문 상태 이름과 타입
import { orderStatusLabel, type OrderStatus } from "../model/types";

/** 진행 순서(결제 → 준비 → 조립 → 배송 → 완료) */
const FLOW: OrderStatus[] = ["paid", "preparing", "assembling", "shipped", "delivered"];
/** 한국 표준시 짧은 날짜·시간 형식 */
const time = new Intl.DateTimeFormat("ko-KR", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Seoul" });
/**
 * 주문 단계 타임라인. 지나온 단계는 시각과 함께, 남은 단계는 흐리게 보여 준다.
 * 조립 서비스가 없는 주문은 조립 단계를 건너뛴다.
 */

export function OrderTimeline({ events, assembly }: { events: { status: OrderStatus; createdAt: string | Date }[]; assembly: boolean }) {
  // 상태별로 도달한 시각을 모으고
  const reached = new Map(events.map((e) => [e.status, e.createdAt]));
  // 취소 시각이 있는지 본다.
  const cancelled = reached.get("cancelled");
  // 조립 서비스가 없으면 조립 단계를 뺀다.
  const steps = FLOW.filter((s) => assembly || s !== "assembling");
  return (
    // 순서 있는 목록
    <ol className="flex flex-col gap-1.5 text-sm">
      {steps.map((status) => {
        // 이 단계에 도달한 시각
        const at = reached.get(status);
        return (
          // 도달했으면 밝게, 아니면 흐리게
          <li key={status} className={`flex gap-3 ${at ? "text-cream" : "text-mute-200"}`}>
            {/* 도달 표시(● / ○)는 장식이라 숨긴다. */}
            <span aria-hidden="true">{at ? "●" : "○"}</span>
            <span className="min-w-24">{orderStatusLabel[status]}</span>
            {/* 시각 또는 "대기" */}
            <span className="font-mono text-xs tabular-nums">{at ? time.format(new Date(at)) : "대기"}</span>
            {/* 색만으로 구분하지 않도록 보조기기에는 "완료"·"아직"을 읽어 준다. */}
            <span className="sr-only">{at ? "완료" : "아직"}</span>
          </li>
        );
      })}
      {/* 취소된 주문이면 마지막에 취소 단계를 붉게 보인다. */}
      {cancelled && (
        <li className="flex gap-3 text-brand">
          <span aria-hidden="true">×</span>
          <span className="min-w-24">주문 취소</span>
          <span className="font-mono text-xs tabular-nums">{time.format(new Date(cancelled))}</span>
        </li>
      )}
    </ol>
  );
}
