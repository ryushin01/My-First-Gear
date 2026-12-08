// 클릭·스크롤을 처리하는 클라이언트 컴포넌트
"use client";

// 고유 id를 만드는 훅과 마우스 이벤트 타입
import { useId, type MouseEvent } from "react";

/** 원 둘레 네 곳에 같은 글자를 고르게 놓는다. */
/** 글자 경로를 따라 놓을 시작 위치(경로 길이의 0·25·50·75%) */
const RING_OFFSETS = ["0%", "25%", "50%", "75%"];

/**
 * 세로 메뉴 오른쪽의 원: 둘레를 따라 "CLICK HERE" 글자가 천천히 돌고, 누르면 다음 섹션(본문 내용)으로 이동한다.
 * 움직임 줄이기 설정에서는 글자가 멈추고 스크롤도 바로 이동한다.
 */
export function NextSectionBall() {
  // 글자가 따라갈 원 경로의 id(고정 id를 쓰지 않는다).
  const pathId = useId();

  // 누르면 본문 내용 영역으로 내려간다.
  const goNext = (event: MouseEvent<HTMLButtonElement>) => {
    // 같은 머리말이 속한 본문 영역(.sk-main) 안의 내용(.sk-content)을 찾는다.
    const target = event.currentTarget.closest(".sk-main")?.querySelector<HTMLElement>(".sk-content");
    // 없으면 아무것도 하지 않는다.
    if (!target) return;
    // 움직임 줄이기 설정을 확인해
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // 켜져 있으면 바로, 아니면 부드럽게 스크롤한다.
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    // 스크롤은 위에서 했으니 초점만 옮겨 키보드·보조기기 사용자도 본문에서 이어 읽게 한다.
    target.focus({ preventScroll: true });
  };

  return (
    // 버튼 하나. 글자 설명은 아래 숨은 문구가 맡는다.
    <button type="button" className="sk-ball" onClick={goNext}>
      {/* 보조기기에는 "다음 섹션으로 이동"이라고 읽힌다. */}
      <span className="is-sr-only">CLICK HERE: 다음 섹션으로 이동</span>
      {/* 원 그림은 장식이라 숨긴다. */}
      <svg className="sk-ball__svg" viewBox="-69 -69 138 138" width="138" height="138" aria-hidden="true" focusable="false">
        {/* 바깥 원과 안쪽 원 */}
        <circle r="46" className="sk-ball__outer" />
        <circle r="32" className="sk-ball__inner" />
        {/* 천천히 도는 글자 고리 */}
        <g className="sk-ball__ring">
          {/* 글자가 따라갈 원 경로 */}
          <path id={pathId} d="M0,-56a56,56 0 1,1 0,112a56,56 0 1,1 0,-112" fill="none" />
          {/* 같은 글자를 네 곳에 놓는다. */}
          {RING_OFFSETS.map((offset) => (
            <text key={offset} className="sk-ball__text">
              <textPath href={`#${pathId}`} startOffset={offset}>
                CLICK HERE
              </textPath>
            </text>
          ))}
        </g>
      </svg>
      {/* 가운데 점(장식) */}
      <span className="sk-ball__dot" aria-hidden="true" />
    </button>
  );
}
