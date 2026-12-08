"use client";

import { useEffect } from "react";

/**
 * 고정된 왼쪽 메뉴 아래로 파란 면이 지나가면, 그 위에 걸친 항목(로고·메뉴·저작권 표시)만 흰색으로 바꾼다.
 * 파란 면은 [data-blue-surface]로 표시한다.
 */
export function SideTone() {
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const surfaces = [...document.querySelectorAll("[data-blue-surface]")].map((el) => el.getBoundingClientRect());
      for (const target of document.querySelectorAll<HTMLElement>(".sk-side [data-tone]")) {
        const box = target.getBoundingClientRect();
        const y = box.top + box.height / 2;
        const x = box.left + box.width / 2;
        const over = surfaces.some((s) => y >= s.top && y <= s.bottom && x >= s.left && x <= s.right);
        target.toggleAttribute("data-over-blue", over);
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    const controller = new AbortController();
    window.addEventListener("scroll", schedule, { passive: true, signal: controller.signal });
    window.addEventListener("resize", schedule, { signal: controller.signal });
    return () => {
      cancelAnimationFrame(frame);
      controller.abort();
    };
  }, []);
  return null;
}
