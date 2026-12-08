// 제목·공유 정보 타입
import type { Metadata } from "next";
// 자식 타입
import type { ReactNode } from "react";
// 사이트 이름·설명·주소
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/shared/config";
// 글꼴 CSS 변수 클래스
import { fontVariables } from "../fonts";
// 전체 스타일(UnoCSS 유틸리티 포함)
import "../styles/globals.css";
// 화면 위 안내(데모 DB·오프라인 등)
import { SiteNotices } from "./SiteNotices";

/** 기본 제목·설명·공유 정보 */
export const rootMetadata: Metadata = {
  // 상대 주소를 전체 주소로 바꾸는 기준
  metadataBase: SITE_URL,
  // 기본 제목과 하위 화면 제목 템플릿("%s · My First Gear")
  title: { default: SITE_NAME, template: `%s · ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  // RSS 구독 주소를 알려 준다.
  alternates: { types: { "application/rss+xml": [{ url: "/feed.xml", title: `${SITE_NAME} — 신상품과 업데이트` }] } },
  // 공유 미리보기 정보(사이트 이름, 한국어, 웹사이트)
  openGraph: { siteName: SITE_NAME, locale: "ko_KR", type: "website" },
  // 큰 이미지 카드
  twitter: { card: "summary_large_image" },
};

/** 쇼핑몰 루트 레이아웃 */
export function RootLayout({ children }: { children: ReactNode }) {
  return (
    // 한국어 문서, 글꼴 변수, 흑백 모드는 처음에 꺼 둔다(켜짐은 저장소 값으로 바뀐다).
    <html lang="ko" className={fontVariables} data-bw="off">
      <body>
        {/* CRT 화면 효과 겹침 층(장식이라 숨긴다) */}
        <div aria-hidden="true" className="crt-overlay" />
        {/* 화면 위 안내 */}
        <SiteNotices />
        {children}
      </body>
    </html>
  );
}
