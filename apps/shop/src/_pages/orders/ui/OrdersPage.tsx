// 제목 정보 타입
import type { Metadata } from "next";
// 주문 조회 폼
import { OrderLookup } from "./OrderLookup";
// 페이지 제목
import { PageHeading } from "@/shared/ui";
// HUD 화면 틀
import { CrtScreen } from "@/widgets/crt-screen";

/** 탭 제목 */
export const ordersMetadata: Metadata = { title: "주문 조회" };

/** 주문 조회 화면(비회원 주문 번호 + 이름으로 조회) */
export function OrdersPage() {
  // 화면 틀 이름은 "ORDER LOOKUP"
  return (
    <CrtScreen source="ORDER LOOKUP">
      <div className="flex flex-col gap-10 py-10">
        {/* 제목과 안내 문구 */}
        <PageHeading label="Order lookup" title="주문 조회">
          회원 가입 없이 주문 번호와 받는 분 이름으로 조회합니다.
        </PageHeading>
        <OrderLookup />
      </div>
    </CrtScreen>
  );
}
