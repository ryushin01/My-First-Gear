// 로그인 화면의 정적 데모판(*.demo.tsx)
// 브라우저에서 도는 클라이언트 컴포넌트
"use client";
// 정적 데모 빌드: DB가 브라우저에 있으므로 원래 서버 페이지(LoginPage.tsx)를 브라우저에서 돌려 그린다.

// 서버 페이지를 브라우저에서 그려 주는 도우미
import { clientPage } from "@/shared/ui/static-demo";
// 원래 서버 페이지
import { LoginPage as render } from "./LoginPage";

/** 주소의 next(로그인 뒤 갈 곳)를 넘기고, public: true로 로그인 없이 볼 수 있는 화면으로 표시한다. */
export const LoginPage = clientPage(render, (url) => ({ searchParams: Promise.resolve({ next: url.searchParams.get("next") ?? undefined }) }), {
  public: true,
});
