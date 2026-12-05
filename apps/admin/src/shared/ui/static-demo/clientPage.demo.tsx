"use client";

import { redirect, usePathname, useSearchParams } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { useClientRender } from "@mfg/hooks";
import { isAdmin } from "@/shared/lib/server";

const loading = (
  <main id="main" className="section">
    <p role="status">불러오는 중…</p>
  </main>
);

/**
 * 정적 데모 빌드에서 서버 페이지 컴포넌트를 브라우저에서 돌려 그린다(DB는 브라우저 PGlite).
 * 주소(검색 조건·경로)에서 서버와 같은 props를 만들어 넘기고, proxy 대신 어드민 세션 쿠키를 확인해
 * 로그인하지 않았으면 로그인 화면으로 보낸다(public이면 확인하지 않음).
 */
export function clientPage<P>(render: (props: P) => Promise<ReactNode>, toProps: (url: URL) => P, options: { public?: boolean } = {}) {
  function Content() {
    const key = `${usePathname()}?${useSearchParams().toString()}`;
    const node = useClientRender(async () => {
      const url = new URL(window.location.href);
      if (!options.public && !(await isAdmin())) redirect(`/login?next=${encodeURIComponent(url.pathname + url.search)}`);
      return render(toProps(url));
    }, key);
    return node ?? loading;
  }

  return function ClientPage() {
    return (
      <Suspense fallback={loading}>
        <Content />
      </Suspense>
    );
  };
}
