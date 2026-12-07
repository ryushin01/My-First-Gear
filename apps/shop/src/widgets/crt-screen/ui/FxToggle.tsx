// 클라이언트 컴포넌트
"use client";

// 효과 켜기·끄기 상태
import { setEffects, useEffectsOn } from "../model/effects";
// ON/OFF 표시
import { SwitchMark } from "./SwitchMark";

/** 움직이는 효과를 멈추는 토글 (KWCAG 6.2.2 정지). 상태는 aria-pressed로 알린다. */
export function FxToggle() {
  // 지금 효과가 켜져 있는지
  const on = useEffectsOn();
  return (
    <button
      type="button"
      // 눌림 상태를 보조기기에 알린다.
      aria-pressed={on}
      // 누르면 반대로 바꾼다.
      onClick={() => setEffects(!on)}
      // 최소 높이 32px로 눌리는 크기를 확보한다.
      className="inline-flex min-h-8 items-center gap-2 justify-self-start font-mono uppercase text-label hover:text-cream"
    >
      효과
      <SwitchMark on={on} />
    </button>
  );
}
