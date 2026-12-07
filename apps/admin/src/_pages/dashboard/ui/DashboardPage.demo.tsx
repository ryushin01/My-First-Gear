// 대시보드 화면의 정적 데모판(*.demo.tsx)
// 브라우저에서 도는 클라이언트 컴포넌트
"use client";
// 정적 데모 빌드: DB가 브라우저에 있으므로 원래 서버 페이지(DashboardPage.tsx)를 브라우저에서 돌려 그린다.

// 서버 페이지를 브라우저에서 그려 주는 도우미
import { clientPage } from "@/shared/ui/static-demo";
// 원래 서버 페이지
import { DashboardPage as render } from "./DashboardPage";

/** 주소에서 읽을 값이 없어 속성은 비워 둔다. */
export const DashboardPage = clientPage(render, () => undefined);
