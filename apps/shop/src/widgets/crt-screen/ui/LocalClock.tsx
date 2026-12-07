// 시계를 외부 값으로 구독하는 클라이언트 컴포넌트
"use client";

// 외부 저장소 구독 훅
import { useSyncExternalStore } from "react";

/** 한국 표준시, 24시간제 "시:분" 형식 */
const formatter = new Intl.DateTimeFormat("ko-KR", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "Asia/Seoul",
});

/** 1분(밀리초) */
const MINUTE = 60_000;

/** 10초마다 다시 읽게 알려 준다(분이 바뀌는 순간을 놓치지 않게). */
function subscribe(onChange: () => void) {
  const id = window.setInterval(onChange, 10_000);
  return () => window.clearInterval(id);
}
/** 분 단위로 내림한 현재 시각. 같은 분 안에서는 같은 값을 돌려줘 다시 그리지 않는다. */

function getMinute() {
  return Math.floor(Date.now() / MINUTE) * MINUTE;
}

/** 현재 시각 표시 */
export function LocalClock() {
  // 서버·첫 화면에서는 null이라 값이 맞지 않는 오류가 없다.
  const minute = useSyncExternalStore(subscribe, getMinute, () => null);

  // 아직 시각을 모르면 자리 표시만 하고 보조기기에서는 숨긴다.
  if (minute === null) return <span aria-hidden="true">--:-- KST</span>;

  // 분 단위 시각을
  const now = new Date(minute);
  // 기계가 읽을 수 있는 시각(dateTime)과 함께 보인다.
  return <time dateTime={now.toISOString()}>{formatter.format(now)} KST</time>;
}
