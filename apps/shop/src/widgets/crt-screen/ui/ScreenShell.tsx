// 클라이언트 컴포넌트
"use client";

// 고유 id와 이벤트 타입
import { useId, type MouseEvent, type ReactNode } from "react";
/**
 * 본문 바로가기와 본문 영역.
 * Cache Components는 이전 화면을 숨긴 채 DOM에 남기므로 main id를 화면마다 다르게 만들고,
 * 바로가기는 자기 화면의 main으로만 초점을 옮긴다.
 */

export function ScreenShell({ header, footer, children }: { header: ReactNode; footer: ReactNode; children: ReactNode }) {
  // 화면마다 다른 main id(useId에서 id에 쓸 수 없는 글자를 뺀다)
  const mainId = `main${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

  // 바로가기를 눌렀을 때
  function skip(event: MouseEvent<HTMLAnchorElement>) {
    // 자기 화면의 main을 찾고
    const main = document.getElementById(mainId);
    if (!main) return;
    // 기본 이동 대신
    event.preventDefault();
    // main으로 초점을 옮기고
    main.focus();
    // 그 위치로 스크롤한다.
    main.scrollIntoView({ block: "start" });
  }

  return (
    <>
      {/* 본문 바로가기 링크: 평소에는 숨기고 초점을 받으면 보인다. */}
      <a
        href={`#${mainId}`}
        onClick={skip}
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-60 focus:bg-cream focus:px-3 focus:py-2 focus:text-ink"
      >
        본문 바로가기
      </a>
      {/* 머리글 */}
      {header}
      {/* 본문(초점을 받을 수 있게 tabIndex=-1) */}
      <main id={mainId} tabIndex={-1} className="crt-content min-w-0 flex-1 px-5 md:px-16">
        {children}
      </main>
      {/* 바닥글 */}
      {footer}
    </>
  );
}
