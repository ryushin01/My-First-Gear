// 어드민 루트 레이아웃: 문서 틀, 스타일, 글꼴, 오프라인·데모 DB 안내
// 제목·검색 노출 정보 타입
import type { Metadata } from "next";
// 안내를 요청 때 판단하려고 쓰는 Suspense와 children 타입
import { Suspense, type ReactNode } from "react";
// Bulma 기본 스타일
import "bulma/css/bulma.min.css";
// 어드민 전용 스타일
import "../styles/admin.css";
// 오프라인 안내(클라이언트)
import { OfflineNotice } from "@/shared/ui";
// 데모 DB 안내(서버 전용)
import { DemoDbNotice } from "@/shared/ui/server";
// 글꼴 CSS 변수 클래스
import { fontVariables } from "../fonts";

/** 기본 제목과 하위 화면 제목 템플릿("%s · My First Gear 어드민") */
export const rootMetadata: Metadata = {
  title: { default: "My First Gear 어드민", template: "%s · My First Gear 어드민" },
  // 어드민은 검색에 노출하지 않는다.
  robots: { index: false, follow: false },
};

export function RootLayout({ children }: { children: ReactNode }) {
  return (
    // 한국어 문서, 밝은 테마, 글꼴 변수
    <html lang="ko" data-theme="light" className={fontVariables}>
      <body>
        {/*
          연결이 끊기면 안내를 보인다.
          어드민 화면은 모두 요청 때 그리므로(로그인 확인) 이 안내도 요청마다 판단한다.
        */}
        <OfflineNotice />
        <Suspense fallback={null}>
          <DemoDbNotice />
        </Suspense>
        {/* 각 화면의 내용 */}
        {children}
      </body>
    </html>
  );
}
