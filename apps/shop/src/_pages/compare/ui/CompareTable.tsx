// 클라이언트 컴포넌트
"use client";

// 링크
import Link from "next/link";
// 가격 표시 형식과 분류 조회
import { formatPrice, getCategory } from "@mfg/catalog";
// 상품 그림
import { GearArt } from "@mfg/gear-art";
// 브랜드·영문 이름, 비교 목록 함수와 훅, 카탈로그 읽기 훅
import { BrandName, clearCompare, EnglishName, toggleCompare, useCatalog, useCompareList } from "@/entities/product";

/** 비교 목록의 상품을 표로 나란히 놓는다. 행은 사양 이름을 합친 것이다. */
export function CompareTable() {
  // 판매 정보가 반영된 카탈로그
  const catalog = useCatalog();
  // 비교 목록의 slug로 상품을 찾는다(카탈로그에 없으면 뺀다).
  const items = useCompareList().flatMap((slug) => catalog.find((p) => p.slug === slug) ?? []);

  // 비교할 상품이 없으면 안내만 보인다.
  if (items.length === 0) {
    return (
      <p className="py-16 text-center text-mute-100">
        비교할 상품이 없습니다. 상품 상세에서 <strong>비교 담기</strong>를 눌러 최대 4개까지 담을 수 있습니다.{" "}
        <Link href="/gear" className="underline">
          기어 둘러보기
        </Link>
      </p>
    );
  }

  // 모든 상품의 사양 이름을 중복 없이 모아 행으로 쓴다.
  const labels = [...new Set(items.flatMap((p) => p.specs.map((s) => s.label)))];
  // 상품·사양 이름에 해당하는 값을 찾는다(없으면 "-").
  const value = (slug: string, label: string) => items.find((p) => p.slug === slug)?.specs.find((s) => s.label === label)?.value ?? "-";

  return (
    <div className="flex flex-col gap-4">
      {/* 좁은 화면에서는 표가 가로로 스크롤되고, 키보드로도 스크롤할 수 있게 이름을 가진 영역에 초점을 준다. */}
      <div className="overflow-x-auto" role="region" aria-label="상품 비교 표" tabIndex={0}>
        <table className="w-full min-w-[640px] border-collapse text-sm">
          {/* 표의 이름(화면에는 숨김) */}
          <caption className="sr-only">비교 중인 상품 {items.length}개의 가격과 사양</caption>
          <thead>
            <tr className="border-b border-white/20 align-top">
              <th scope="col" className="w-32 py-3 pr-4 text-left font-mono text-xs font-normal uppercase text-label">
                상품
              </th>
              {/* 열 머리글: 상품마다 그림, 이름 링크, 영문 이름, 브랜드·분류, 빼기 버튼 */}
              {items.map((p) => (
                <th key={p.id} scope="col" className="py-3 pr-4 text-left font-normal">
                  <span className="mb-2 grid size-20 place-items-center rounded bg-black/40 text-cream">
                    <GearArt slug={p.slug} className="size-16" />
                  </span>
                  <Link href={`/product/${p.slug}`} className="block font-medium hover:underline">
                    {p.name}
                  </Link>
                  <EnglishName product={p} className="block font-mono text-xs text-label" />
                  <span className="block text-xs text-mute-200">
                    <BrandName product={p} /> · {getCategory(p.categoryId).name}
                  </span>
                  {/* 빼기 버튼: 누르면 비교 목록에서 뺀다. */}
                  <button
                    type="button"
                    onClick={() => toggleCompare(p.slug)}
                    className="mt-2 min-h-8 text-xs text-mute-200 underline hover:text-cream"
                  >
                    {/* 보조기기에는 어느 상품인지 덧붙여 읽힌다. */}
                    빼기<span className="sr-only">: {p.name}</span>
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {/* 가격 행 */}
            <tr className="border-b border-white/10">
              <th scope="row" className="py-2.5 pr-4 text-left font-normal text-mute-200">
                가격
              </th>
              {items.map((p) => (
                <td key={p.id} className="py-2.5 pr-4 font-mono tabular-nums">
                  {formatPrice(p.price)}
                </td>
              ))}
            </tr>
            {/* 평점 행(후기 수 포함) */}
            <tr className="border-b border-white/10">
              <th scope="row" className="py-2.5 pr-4 text-left font-normal text-mute-200">
                평점
              </th>
              {items.map((p) => (
                <td key={p.id} className="py-2.5 pr-4">
                  {p.rating.toFixed(1)} · 후기 {p.reviewCount.toLocaleString("ko-KR")}개
                </td>
              ))}
            </tr>
            {/* 사양 이름마다 한 행 */}
            {labels.map((label) => (
              <tr key={label} className="border-b border-white/10">
                <th scope="row" className="py-2.5 pr-4 text-left font-normal text-mute-200">
                  {label}
                </th>
                {items.map((p) => (
                  <td key={p.id} className="py-2.5 pr-4">
                    {value(p.slug, label)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* 비교 목록을 모두 비우는 버튼 */}
      <button type="button" onClick={clearCompare} className="min-h-11 w-fit rounded-md border border-white/30 px-4 text-sm hover:border-white">
        비교 목록 비우기
      </button>
    </div>
  );
}
