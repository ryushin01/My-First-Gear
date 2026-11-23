"use client";

import { useId, useRef } from "react";

/** 원 둘레 네 곳에 같은 글자를 고르게 놓는다. */
const RING_OFFSETS = ["0%", "25%", "50%", "75%"];

/**
 * 세로 메뉴 오른쪽의 원: 둘레를 따라 "CLICK HERE" 글자가 천천히 돌고, 누르면 다음 섹션(본문 내용)으로 이동한다.
 * 움직임 줄이기 설정에서는 글자가 멈추고 스크롤도 바로 이동한다.
 */
export function NextSectionBall() {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const pathId = useId();

  const goNext = () => {
    const target = buttonRef.current?.closest(".sk-main")?.querySelector<HTMLElement>(".sk-content");
    if (!target) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    target.focus({ preventScroll: true });
  };

  return (
    <button ref={buttonRef} type="button" className="sk-ball" onClick={goNext}>
      <span className="is-sr-only">CLICK HERE: 다음 섹션으로 이동</span>
      <svg className="sk-ball__svg" viewBox="-69 -69 138 138" width="138" height="138" aria-hidden="true" focusable="false">
        <circle r="46" className="sk-ball__outer" />
        <circle r="32" className="sk-ball__inner" />
        <g className="sk-ball__ring">
          <path id={pathId} d="M0,-56a56,56 0 1,1 0,112a56,56 0 1,1 0,-112" fill="none" />
          {RING_OFFSETS.map((offset) => (
            <text key={offset} className="sk-ball__text">
              <textPath href={`#${pathId}`} startOffset={offset}>
                CLICK HERE
              </textPath>
            </text>
          ))}
        </g>
      </svg>
      <span className="sk-ball__dot" aria-hidden="true" />
    </button>
  );
}
