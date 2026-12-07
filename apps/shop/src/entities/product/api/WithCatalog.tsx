// 서버에서만 쓰이게 하는 표시
import "server-only";
// 자식 타입
import type { ReactNode } from "react";
// 판매 정보를 클라이언트에 나눠 주는 제공자
import { CatalogProvider } from "../model/CatalogProvider";
// 판매 정보 읽기
import { getSalesInfo } from "./getCatalog";

/**
 * 가격·재고를 반영한 카탈로그가 필요한 화면(목록, PC 견적, 장바구니, 결제)만 감싼다.
 * 원본 카탈로그는 이미 브라우저 코드에 있으므로 판매 정보만 보내고(상품마다 약 100바이트), 브라우저에서 합친다.
 */
export async function WithCatalog({ children }: { children: ReactNode }) {
  // 서버에서 판매 정보를 읽어 제공자에 넘기고, 자식은 그 안에서 그려진다.
  return <CatalogProvider sales={await getSalesInfo()}>{children}</CatalogProvider>;
}
