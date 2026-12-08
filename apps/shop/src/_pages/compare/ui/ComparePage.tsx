// 제목 정보 타입
import type { Metadata } from "next";
// 판매 정보를 반영한 카탈로그 제공자
import { WithCatalog } from "@/entities/product/index.server";
// 페이지 제목
import { PageHeading } from "@/shared/ui";
// HUD 화면 틀
import { CrtScreen } from "@/widgets/crt-screen";
// 비교 표
import { CompareTable } from "./CompareTable";

/** 탭 제목 */
export const compareMetadata: Metadata = { title: "상품 비교" };

/** 상품 비교 화면 */
export function ComparePage() {
  // 화면 틀 이름은 "COMPARE"
  return (
    <CrtScreen source="COMPARE">
      <div className="flex flex-col gap-10 py-10">
        <PageHeading label="Compare" title="상품 비교" />
        {/* 가격·재고가 반영된 카탈로그 안에서 비교 표를 그린다. */}
        <WithCatalog>
          <CompareTable />
        </WithCatalog>
      </div>
    </CrtScreen>
  );
}
