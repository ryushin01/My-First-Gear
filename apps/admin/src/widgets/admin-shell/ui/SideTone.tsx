// 브라우저 효과(스크롤·크기 변경)를 쓰는 클라이언트 컴포넌트
"use client";

// 효과 훅
import { useEffect } from "react";

/**
 * 고정된 왼쪽 메뉴 아래로 파란 면이 지나가면, 그 위에 걸친 항목(로고·메뉴·저작권 표시)만 흰색으로 바꾼다.
 * 파란 면은 [data-blue-surface]로 표시한다.
 */
export function SideTone() {
  // 화면에 붙는 동안만 동작한다.
  useEffect(() => {
    // 다음 그리기에 맞춘 갱신 예약 번호(0이면 예약 없음)
    let frame = 0;
    // 항목마다 파란 면 위에 있는지 다시 계산한다.
    const update = () => {
      frame = 0;
      // 파란 면들의 화면 위치
      const surfaces = [...document.querySelectorAll("[data-blue-surface]")].map((el) => el.getBoundingClientRect());
      // 메뉴 안에서 색을 바꿀 항목들을 돌며
      for (const target of document.querySelectorAll<HTMLElement>(".sk-side [data-tone]")) {
        const box = target.getBoundingClientRect();
        // 항목 가운데 좌표가
        const y = box.top + box.height / 2;
        const x = box.left + box.width / 2;
        // 어느 파란 면 안에 들어 있는지
        const over = surfaces.some((s) => y >= s.top && y <= s.bottom && x >= s.left && x <= s.right);
        // 들어 있으면 data-over-blue 속성을 켜고 아니면 끈다(색은 CSS가 정한다).
        target.toggleAttribute("data-over-blue", over);
      }
    };
    // 스크롤·크기 변경이 연달아 와도 그리기 한 번에 한 번만 계산한다.
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    // 처음 한 번 계산한다.
    update();
    // AbortController 하나로 두 리스너를 한꺼번에 해제한다.
    const controller = new AbortController();
    // 스크롤은 막지 않는 리스너(passive)로
    window.addEventListener("scroll", schedule, { passive: true, signal: controller.signal });
    window.addEventListener("resize", schedule, { signal: controller.signal });
    // 화면에서 사라질 때 예약을 취소하고 리스너를 해제한다.
    return () => {
      cancelAnimationFrame(frame);
      controller.abort();
    };
  }, []);
  // 화면에는 아무것도 그리지 않는다.
  return null;
}
