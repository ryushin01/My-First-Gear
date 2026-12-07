// 제목 정보 타입
import type { Metadata } from "next";
// 주소 읽기를 기다리는 동안 보일 자리를 위한 Suspense
import { Suspense } from "react";
// 판매 정보를 반영한 카탈로그 제공자
import { WithCatalog } from "@/entities/product/index.server";
// 페이지 제목
import { PageHeading } from "@/shared/ui";
// HUD 화면 틀
import { CrtScreen } from "@/widgets/crt-screen";
// 셋업 고르기 화면
import { SetupPlanner } from "./SetupPlanner";

/** 탭 제목과 검색·공유 설명 */
export const setupMetadata: Metadata = {
  title: "데스크 셋업",
  description: "책상, 의자, 모니터, 모니터암, 조명을 골라 크기와 무게가 맞는지 확인하는 데스크 셋업 조합",
};

/** 데스크 셋업 화면 */
export function SetupPage() {
  return (
    // 화면 틀 이름은 "DESK SETUP"
    <CrtScreen source="DESK SETUP">
      <div className="flex flex-col gap-10 py-10">
        <PageHeading label="Desk Setup" title="데스크 셋업">
          {/* 칸마다 장비를 고르면 크기·무게가 맞는지 확인하고, 조합은 브라우저에 저장되며 주소로 공유할 수 있다는 안내 */}
          책상부터 마이크까지 칸마다 장비를 고르면 모니터암이 모니터 크기와 무게를 버티는지, 책상에 모니터와 스피커가 들어가는지 확인합니다. 조합은 이
          브라우저에 저장되고 주소로 공유할 수 있습니다.
        </PageHeading>
        {/* 셋업을 불러오는 동안 안내 문구를 보인다. */}
        <Suspense fallback={<p className="text-mute-200">셋업을 불러오는 중…</p>}>
          {/* 가격·재고가 반영된 카탈로그 안에서 그린다. */}
          <WithCatalog>
            <SetupPlanner />
          </WithCatalog>
        </Suspense>
      </div>
    </CrtScreen>
  );
}
