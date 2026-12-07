// 주문 목록 화면의 정적 데모판(*.demo.tsx)
// 브라우저에서 도는 클라이언트 컴포넌트
"use client";
// 정적 데모 빌드: DB가 브라우저에 있으므로 원래 서버 페이지(OrdersPage.tsx)를 브라우저에서 돌려 그린다.

// 서버 페이지를 브라우저에서 그려 주는 도우미
import { clientPage } from "@/shared/ui/static-demo";
// 원래 서버 페이지
import { OrdersPage as render } from "./OrdersPage";

/** 주소의 status 쿼리(상태 필터)를 서버 페이지의 searchParams로 넘긴다. */
export const OrdersPage = clientPage(render, (url) => ({ searchParams: Promise.resolve({ status: url.searchParams.get("status") ?? undefined }) }));
