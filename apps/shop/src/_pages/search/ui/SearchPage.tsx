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
// 검색 결과
import { SearchResults } from "./SearchResults";

/** 탭 제목 */
export const searchMetadata: Metadata = { title: "검색" };

/** 검색 화면 */
export function SearchPage() {
  // 화면 틀 이름은 "SEARCH"
  return (
    <CrtScreen source="SEARCH">
      <div className="flex flex-col gap-10 py-10">
        <PageHeading label="Search" title="검색" />
        {/* 가격·재고가 반영된 카탈로그 안에서 */}
        <WithCatalog>
          {/* 검색어를 읽는 동안에는 "불러오는 중…"을 보인다. */}
          <Suspense fallback={<p className="text-mute-200">불러오는 중…</p>}>
            <SearchResults />
          </Suspense>
        </WithCatalog>
      </div>
    </CrtScreen>
  );
}
