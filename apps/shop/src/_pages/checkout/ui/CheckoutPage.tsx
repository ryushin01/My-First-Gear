// 제목 정보 타입
import type { Metadata } from "next";
// 판매 정보를 반영한 카탈로그 제공자
import { WithCatalog } from "@/entities/product/index.server";
// 결제 폼
import { CheckoutForm } from "./CheckoutForm";
// 페이지 제목
import { PageHeading } from "@/shared/ui";
// HUD 화면 틀
import { CrtScreen } from "@/widgets/crt-screen";

/** 탭 제목. 결제 화면은 검색에 노출하지 않는다. */
export const checkoutMetadata: Metadata = { title: "주문하기", robots: { index: false } };

/** 결제(주문하기) 화면 */
export function CheckoutPage() {
  // 화면 틀 이름은 "CHECKOUT"
  return (
    <CrtScreen source="CHECKOUT">
      <div className="flex flex-col gap-10 py-10">
        <PageHeading label="Checkout" title="주문하기">
          {/* 필수 입력 표시(*) 안내 */}
          <span className="text-brand">*</span> 표시는 꼭 입력해야 하는 항목입니다.
        </PageHeading>
        {/* 가격·재고가 반영된 카탈로그 안에서 결제 폼을 그린다. */}
        <WithCatalog>
          <CheckoutForm />
        </WithCatalog>
      </div>
    </CrtScreen>
  );
}
