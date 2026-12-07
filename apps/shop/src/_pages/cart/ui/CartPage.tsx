// 제목 정보 타입
import type { Metadata } from "next";
// 판매 정보를 반영한 카탈로그 제공자
import { WithCatalog } from "@/entities/product/index.server";
// 페이지 제목
import { PageHeading } from "@/shared/ui";
// 장바구니 내용
import { CartPanel } from "./CartPanel";
// HUD 화면 틀
import { CrtScreen } from "@/widgets/crt-screen";

/** 탭 제목 */
export const cartMetadata: Metadata = { title: "장바구니" };

/** 장바구니 화면 */
export function CartPage() {
  // 화면 틀 이름은 "CART"
  return (
    <CrtScreen source="CART">
      <div className="flex flex-col gap-10 py-10">
        <PageHeading label="Cart" title="장바구니" />
        {/* 가격·재고가 반영된 카탈로그 안에서 장바구니를 그린다. */}
        <WithCatalog>
          <CartPanel />
        </WithCatalog>
      </div>
    </CrtScreen>
  );
}
