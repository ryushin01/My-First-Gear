// 주문 상세 화면의 정적 데모판(*.demo.tsx)
// 브라우저에서 도는 클라이언트 컴포넌트
"use client";
// 정적 데모 빌드: DB가 브라우저에 있으므로 원래 서버 페이지(OrderDetailPage.tsx)를 브라우저에서 돌려 그린다.

// 서버 페이지를 브라우저에서 그려 주는 도우미
import { clientPage } from "@/shared/ui/static-demo";
// 원래 서버 페이지
import { OrderDetailPage as render } from "./OrderDetailPage";
/** 주문 번호는 브라우저 DB에서 정해지므로 정적 화면은 /orders/_ 하나만 만들고, Workers 정적 자산이 /orders/* 를 이 화면으로 돌린다(_redirects). */

export const OrderDetailPage = clientPage(render, (url) => ({
  // 주소의 마지막 조각을 주문 번호로 읽는다.
  params: Promise.resolve({ id: decodeURIComponent(url.pathname.split("/").filter(Boolean).at(-1) ?? "") }),
}));
