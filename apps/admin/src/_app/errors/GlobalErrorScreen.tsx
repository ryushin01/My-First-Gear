// 루트 레이아웃까지 실패했을 때의 전역 오류 화면
// 클라이언트 컴포넌트
"use client";

// 오류를 로그로 남기는 효과
import { useEffect } from "react";
// 레이아웃이 없으니 Bulma 스타일을 직접 가져온다.
import "bulma/css/bulma.min.css";
/** 루트 레이아웃까지 실패했을 때의 화면(global-error.tsx). 레이아웃을 대신하므로 html·body를 직접 둔다. */

export function GlobalErrorScreen({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    // 오류를 콘솔에 남긴다.
    console.error(error);
  }, [error]);

  return (
    // 한국어 문서, 밝은 테마
    <html lang="ko" data-theme="light">
      <body>
        {/* 페이지 제목(레이아웃이 없어 직접 적는다) */}
        <title>화면을 그리지 못했습니다 · My First Gear 어드민</title>
        <main className="section">
          <div className="container" style={{ maxWidth: 560 }}>
            <h1 className="title">화면을 그리지 못했습니다</h1>
            <p className="mb-4">잠시 연결이 끊겼거나 문제가 생겼습니다. 다시 시도하거나 대시보드로 돌아가 주세요.</p>
            {/* 안내 문구 */}
            <div className="buttons">
              {/* 다시 시도 */}
              <button type="button" className="button is-link" onClick={() => retry()}>
                다시 시도
              </button>
              <a href="/" className="button">
                대시보드로
              </a>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
