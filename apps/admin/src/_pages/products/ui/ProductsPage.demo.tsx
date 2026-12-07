// 상품 판매 정보 화면의 정적 데모판(*.demo.tsx)
// 브라우저에서 도는 클라이언트 컴포넌트
"use client";
// 정적 데모 빌드: DB가 브라우저에 있으므로 원래 서버 페이지(ProductsPage.tsx)를 브라우저에서 돌려 그린다.

// 서버 페이지를 브라우저에서 그려 주는 도우미
import { clientPage } from "@/shared/ui/static-demo";
// 원래 서버 페이지
import { ProductsPage as render } from "./ProductsPage";

export const ProductsPage = clientPage(render, (url) => ({
  // 주소의 category 쿼리(분류 필터)를 서버 페이지의 searchParams로 넘긴다.
  searchParams: Promise.resolve({ category: url.searchParams.get("category") ?? undefined }),
}));
