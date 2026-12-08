// 타이머를 쓰는 클라이언트 컴포넌트
"use client";

// 상태와 효과 훅
import { useEffect, useState } from "react";
// 효과 켜짐 상태
import { useEffectsOn } from "../model/effects";

/** 초를 "시:분:초"(두 자리)로 바꾼다. */
function format(totalSeconds: number) {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return [h, m, s].map((n) => String(n).padStart(2, "0")).join(":");
}

/** 페이지에 머문 시간을 VHS 타임코드처럼 보여준다. 장식이므로 보조기기에는 읽히지 않게 한다. */
export function Timecode() {
  // 흐른 초
  const [seconds, setSeconds] = useState(0);
  // 효과를 끄면 멈춘다 (KWCAG 6.2.2)
  const running = useEffectsOn();

  useEffect(() => {
    // 멈춘 상태면 타이머를 만들지 않는다.
    if (!running) return;
    // 1초마다 하나씩 올린다.
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    // 화면에서 사라지거나 멈추면 타이머를 지운다.
    return () => window.clearInterval(id);
  }, [running]);

  return (
    // 장식이라 보조기기에서 숨기고, 숫자 폭이 같은 글꼴로 흔들리지 않게 한다.
    <span aria-hidden="true" className="font-mono tabular-nums">
      {format(seconds)}
    </span>
  );
}
