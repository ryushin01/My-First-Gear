// 링크
import Link from "next/link";
// 제목 정보 타입
import type { Metadata } from "next";
// 판매 정보를 반영한 카탈로그 제공자
import { WithCatalog } from "@/entities/product/index.server";
// 주소 읽기를 기다리는 동안 보일 자리를 위한 Suspense
import { Suspense } from "react";
// 견적 고르기 화면
import { BuildPlanner } from "./BuildPlanner";
// 페이지 제목
import { PageHeading } from "@/shared/ui";
// HUD 화면 틀
import { CrtScreen } from "@/widgets/crt-screen";

/** 탭 제목과 검색·공유 설명 */
export const buildMetadata: Metadata = { title: "PC 견적", description: "부품을 고르면 호환성을 바로 확인하는 PC 견적" };

/** PC 견적 화면 */
export function BuildPage() {
  return (
    // 화면 틀 이름은 "PC BUILD"
    <CrtScreen source="PC BUILD">
      <div className="flex flex-col gap-10 py-10">
        <PageHeading label="PC Build" title="PC 견적">
          {/* 확인하는 항목(소켓, 메모리 규격, 크기, 길이, 높이, 파워 용량)과 저장·공유 안내, 빠른 견적 링크 */}
          칸마다 부품을 고르면 소켓, 메모리 규격, 메인보드 크기, 그래픽카드 길이, 쿨러 높이, 파워 용량을 확인합니다. 견적은 이 브라우저에
          저장되고(회원은 계정에도), 주소로 공유할 수 있습니다. 처음이라면{" "}
          <Link href="/build/quick" className="underline">
            예산별 빠른 견적
          </Link>
          으로 시작해 보세요.
        </PageHeading>
        {/* 견적을 불러오는 동안 안내 문구를 보인다. */}
        <Suspense fallback={<p className="text-mute-200">견적을 불러오는 중…</p>}>
          {/* 가격·재고가 반영된 카탈로그 안에서 그린다. */}
          <WithCatalog>
            <BuildPlanner />
          </WithCatalog>
        </Suspense>
      </div>
    </CrtScreen>
  );
}
