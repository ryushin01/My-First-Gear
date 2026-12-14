// 컨텍스트를 쓰는 클라이언트 컴포넌트
"use client";

// 컨텍스트와 메모 훅
import { createContext, use, useMemo, type ReactNode } from "react";
// 원본 카탈로그와 판매 정보를 합치는 함수
import { products as baseProducts, withSalesInfo, type Product, type SalesInfo } from "@mfg/catalog";

/** 카탈로그를 나눠 주는 컨텍스트. 제공자가 없으면 원본 카탈로그를 쓴다. */
const CatalogContext = createContext<Product[]>(baseProducts);

/** 서버가 보낸 판매 정보(가격·재고·노출·평점)를 원본 카탈로그와 합쳐 클라이언트 컴포넌트에 나눠 준다. */
export function CatalogProvider({ sales, children }: { sales: SalesInfo[]; children: ReactNode }) {
  // 판매 정보가 바뀔 때만 다시 합친다.
  const products = useMemo(() => withSalesInfo(baseProducts, sales), [sales]);
  return <CatalogContext value={products}>{children}</CatalogContext>;
}

/** 합친 카탈로그를 읽는 훅 */
export function useCatalog(): Product[] {
  // React 19: 컨텍스트는 use로 읽는다.
  return use(CatalogContext);
}
