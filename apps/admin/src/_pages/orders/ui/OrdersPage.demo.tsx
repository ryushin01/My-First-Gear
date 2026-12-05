"use client";

// 정적 데모 빌드: DB가 브라우저에 있으므로 원래 서버 페이지(OrdersPage.tsx)를 브라우저에서 돌려 그린다.
import { clientPage } from "@/shared/ui/static-demo";
import { OrdersPage as render } from "./OrdersPage";

export const OrdersPage = clientPage(render, (url) => ({ searchParams: Promise.resolve({ status: url.searchParams.get("status") ?? undefined }) }));
