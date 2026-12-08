// 제목 정보 타입
import type { Metadata } from "next";
// 판매 정보를 반영한 카탈로그 제공자
import { WithCatalog } from "@/entities/product/index.server";
// 페이지 제목
import { PageHeading } from "@/shared/ui";
// HUD 화면 틀
import { CrtScreen } from "@/widgets/crt-screen";
// 예산·용도로 견적을 고르는 폼
import { QuickBuild } from "./QuickBuild";

/** 탭 제목 */
export const quickBuildMetadata: Metadata = { title: "예산별 빠른 견적" };

/** 예산별 빠른 견적 화면 */
export function QuickBuildPage() {
  // 화면 틀 이름은 "QUICK BUILD"
  return (
    <CrtScreen source="QUICK BUILD">
      <div className="flex flex-col gap-10 py-10">
        <PageHeading label="Quick build" title="예산별 빠른 견적">
          {/* 예산과 용도만 고르면 호환되는 구성을 골라 준다는 안내 */}
          예산과 용도만 고르면 호환되는 PC 구성을 골라 드립니다. 마음에 들면 그대로 PC 견적으로 가져가 부품을 바꿀 수 있습니다.
        </PageHeading>
        {/* 가격·재고가 반영된 카탈로그 안에서 그린다. */}
        <WithCatalog>
          <QuickBuild />
        </WithCatalog>
      </div>
    </CrtScreen>
  );
}
