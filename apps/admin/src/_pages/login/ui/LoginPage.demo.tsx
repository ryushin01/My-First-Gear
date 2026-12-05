"use client";

// 정적 데모 빌드: DB가 브라우저에 있으므로 원래 서버 페이지(LoginPage.tsx)를 브라우저에서 돌려 그린다.
import { clientPage } from "@/shared/ui/static-demo";
import { LoginPage as render } from "./LoginPage";

export const LoginPage = clientPage(render, (url) => ({ searchParams: Promise.resolve({ next: url.searchParams.get("next") ?? undefined }) }), {
  public: true,
});
