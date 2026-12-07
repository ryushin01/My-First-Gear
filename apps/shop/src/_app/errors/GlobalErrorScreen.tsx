// 클라이언트 컴포넌트
"use client";

// 효과 훅
import { useEffect } from "react";
// 글꼴 CSS 변수 클래스
import { fontVariables } from "../fonts";
// 오류 보고
import { reportError } from "../monitoring";
// 레이아웃이 없으니 전역 스타일을 직접 가져온다.
import "../styles/globals.css";
/**
 * 루트 레이아웃까지 실패했을 때의 화면(global-error.tsx). 레이아웃을 대신하므로 html·body·전역 스타일을 직접 둔다.
 * 앱의 다른 부분에 기대지 않도록 브라운관 틀만 그리고, 홈으로는 전체 페이지를 다시 불러온다.
 */

export function GlobalErrorScreen({ error, retry }: { error: unknown; retry: () => void }) {
  // 오류를 모니터링으로 보낸다.
  useEffect(() => {
    reportError(error);
  }, [error]);

  return (
    // 한국어 문서, 글꼴 변수, 흑백 모드는 꺼 둔다.
    <html lang="ko" className={fontVariables} data-bw="off">
      <body>
        {/* 페이지 제목(레이아웃이 없어 직접 적는다) */}
        <title>화면을 그리지 못했습니다 · My First Gear</title>
        {/* CRT 효과 겹침 층(장식이라 숨김) */}
        <div aria-hidden="true" className="crt-overlay" />
        {/* 브라운관 틀 */}
        <div className="crt-screen">
          <main className="crt-content flex flex-1 flex-col justify-center gap-6 px-5 py-24 md:px-16">
            {/* 오류 라벨과 제목, 안내 문구 */}
            <p className="mono-label">[Error · Signal lost]</p>
            <h1 className="font-display text-5xl leading-none md:text-7xl">화면을 그리지 못했습니다</h1>
            <p className="max-w-2xl text-mute-100">잠시 연결이 끊겼거나 문제가 생겼습니다. 다시 시도하거나 홈으로 돌아가 주세요.</p>
            <div className="flex flex-wrap gap-3">
              {/* 다시 시도 */}
              <button type="button" onClick={() => retry()} className="min-h-11 rounded-md bg-cream px-5 font-medium text-ink hover:bg-white">
                다시 시도
                {/* 앱 틀이 망가진 상태라 클라이언트 이동 대신 전체 페이지를 다시 불러온다. */}
              </button>
              <a href="/" className="inline-flex min-h-11 items-center rounded-md border border-white/30 px-5 hover:border-white">
                홈으로
              </a>
            </div>
          </main>
        </div>
      </body>
    </html>
  );
}
