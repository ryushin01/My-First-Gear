// 브라우저에서 도는 클라이언트 컴포넌트
"use client";

// 주소 읽기와 이동 함수
import { redirect, usePathname, useSearchParams } from "next/navigation";
// 로딩 중 화면용 Suspense
import { Suspense, type ReactNode } from "react";
// 서버 페이지를 브라우저에서 그리는 훅(@mfg/hooks)
import { useClientRender } from "@mfg/hooks";
// 어드민 세션 확인
import { isAdmin } from "@/shared/lib/server";

/** 그리는 동안 보일 "불러오는 중" 화면(role="status") */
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
  // 실제로 그리는 안쪽 컴포넌트
  function Content() {
    // 경로나 검색 조건이 바뀌면 다시 그리도록 키를 만든다.
    const key = `${usePathname()}?${useSearchParams().toString()}`;
    // 비동기 서버 페이지를 브라우저에서 실행한다.
    const node = useClientRender(async () => {
      // 현재 주소를 읽어
      const url = new URL(window.location.href);
      // 공개 화면이 아닌데 어드민이 아니면 로그인 화면으로 보낸다(원래 가려던 곳은 next로).
      if (!options.public && !(await isAdmin())) redirect(`/login?next=${encodeURIComponent(url.pathname + url.search)}`);
      // 서버와 같은 props로 서버 페이지를 그린다.
      return render(toProps(url));
    }, key);
    // 아직 그리지 못했으면 로딩 화면
    return node ?? loading;
  }

  // 주소를 읽는 훅이 Suspense를 요구하므로 감싸서 내보낸다.
  return function ClientPage() {
    return (
      <Suspense fallback={loading}>
        <Content />
      </Suspense>
    );
  };
}
