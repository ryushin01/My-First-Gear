import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import "bulma/css/bulma.min.css";
import "../styles/admin.css";
import { OfflineNotice } from "@/shared/ui";
import { DemoDbNotice } from "@/shared/ui/server";
import { fontVariables } from "../fonts";

export const rootMetadata: Metadata = {
  title: { default: "My First Gear 어드민", template: "%s · My First Gear 어드민" },
  robots: { index: false, follow: false },
};

export function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko" data-theme="light" className={fontVariables}>
      <body>
        <OfflineNotice />
        {/* 어드민 화면은 모두 요청 때 그리므로(로그인 확인) 이 안내도 요청마다 판단한다. */}
        <Suspense fallback={null}>
          <DemoDbNotice />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
