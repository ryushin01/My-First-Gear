// 제목 정보 타입
import type { Metadata } from "next";
// 판매 정보를 반영한 카탈로그 제공자
import { WithCatalog } from "@/entities/product/index.server";
// 없는 분류일 때 404 화면을 보이는 함수
import { notFound } from "next/navigation";
// 로딩 중 자리를 위한 Suspense
import { Suspense } from "react";
// 분류 목록·채널 번호·분류 id 검사 함수
import { categories, channelOf, getCategory, isCategoryId, type CategoryId } from "@mfg/catalog";
// 상품 목록(검색·정렬·필터)과 로딩 자리
import { ProductBrowser, ProductBrowserFallback } from "./ProductBrowser";
// 분류 메뉴
import { CategoryNav } from "./CategoryNav";
// 없는 화면의 제목
import { NOT_FOUND_TITLE } from "@/shared/config";
// HUD 화면 틀
import { CrtScreen } from "@/widgets/crt-screen";

/** 화면 틀 아래 상태 표시줄에 보일 값(CH 번호와 분류 코드) */
function sourceOf(categoryId?: CategoryId) {
  return categoryId ? `CH ${channelOf(categoryId)} · ${getCategory(categoryId).code}` : "CH 00 · ALL GEAR";
}

/** 분류 하나(또는 전체)의 목록 화면: 왼쪽 분류 메뉴, 오른쪽 제목과 상품 목록 */
function GearList({ categoryId }: { categoryId?: CategoryId }) {
  // 분류가 없으면 전체
  const category = categoryId ? getCategory(categoryId) : undefined;
  const channel = categoryId ? channelOf(categoryId) : "00";
  // 분류 메뉴는 넓은 화면에서 위쪽에 붙어 따라온다.

  return (
    <div className="grid gap-10 py-10 lg:grid-cols-[200px_1fr]">
      <aside className="lg:sticky lg:top-40 lg:self-start">
        <CategoryNav current={categoryId} />
      </aside>
      <div className="flex min-w-0 flex-col gap-6">
        <header className="flex flex-col gap-2">
          <p className="mono-label">
            [CH {channel} · {category?.code ?? "ALL GEAR"}]
          </p>
          <h1 className="font-display text-5xl leading-none md:text-7xl">{category?.name ?? "전체 기어"}</h1>
        </header>
        {/* 가격·재고가 반영된 카탈로그 안에서 목록을 그린다. */}
        <WithCatalog>
          {/* 목록을 불러오는 동안 같은 모양의 자리 표시를 보인다. */}
          <Suspense fallback={<ProductBrowserFallback categoryId={categoryId} />}>
            <ProductBrowser categoryId={categoryId} />
          </Suspense>
        </WithCatalog>
      </div>
    </div>
  );
}

/** 전체 기어 화면 */
export function AllGearPage() {
  return (
    <CrtScreen source={sourceOf()}>
      <GearList />
    </CrtScreen>
  );
}

/** 전체 기어 탭 제목 */
export const allGearMetadata: Metadata = { title: "전체 기어" };

type CategoryPageProps = { params: Promise<{ category: string }> };
/**
 * 분류 화면에서 주소 값(분류 id)을 Promise로 받는다.
 * 화면 프레임은 Suspense 밖에 두어, 내용이 들어와도 본문 바로가기와 초점이 그대로 남게 한다.
 */

export function CategoryGearPage({ params }: CategoryPageProps) {
  return (
    // 상태 표시줄 값은 주소 값이 풀리면 채운다(올바른 분류일 때만).
    <CrtScreen source={<Suspense fallback="TUNING…">{params.then(({ category }) => (isCategoryId(category) ? sourceOf(category) : ""))}</Suspense>}>
      <Suspense fallback={<p className="py-24 text-center font-mono text-xs uppercase text-label">Tuning…</p>}>
        {params.then(({ category }) => {
          // 분류 id가 아니면 404 화면
          if (!isCategoryId(category)) notFound();
          return <GearList categoryId={category} />;
        })}
      </Suspense>
    </CrtScreen>
  );
}

/** 빌드 때 미리 만들 분류 목록 */
export function generateCategoryParams() {
  return categories.map((category) => ({ category: category.id }));
}

/** 분류 화면의 제목을 만드는 함수 */
export async function generateCategoryMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { category } = await params;
  // 없는 카테고리는 스트리밍 도중 404 화면이 되어 이 메타데이터가 쓰인다. 404 화면과 같은 제목을 준다.
  return { title: isCategoryId(category) ? getCategory(category).name : NOT_FOUND_TITLE };
}
