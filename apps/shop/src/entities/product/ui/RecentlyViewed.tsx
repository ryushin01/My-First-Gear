// 클라이언트 컴포넌트
"use client";

// 링크
import Link from "next/link";
// 효과 훅
import { useEffect } from "react";
// slug로 상품 찾기
import { getProductBySlug } from "@mfg/catalog";
// 상품 그림
import { GearArt } from "@mfg/gear-art";
// 최근 본 상품 목록 읽기·기록 함수
import { recordRecent, useRecentList } from "../model/lists";
/** 상품 상세에서 본 상품을 기록한다. 화면에는 아무것도 그리지 않는다. */

export function RecordRecentView({ slug }: { slug: string }) {
  // 화면에 나타날 때 기록한다.
  useEffect(() => recordRecent(slug), [slug]);
  return null;
}
/** 최근 본 상품. 기록이 없으면 그리지 않는다. */

export function RecentlyViewed({ exclude, headingLevel = 2 }: { exclude?: string; headingLevel?: 2 | 3 }) {
  // 기록에서 지금 보는 상품을 빼고
  const items = useRecentList()
    .filter((slug) => slug !== exclude)
    // 카탈로그에 있는 상품만 남기고
    .flatMap((slug) => getProductBySlug(slug) ?? [])
    // 여섯 개까지 보인다.
    .slice(0, 6);
  // 보일 것이 없으면 그리지 않는다.
  if (items.length === 0) return null;
  // 제목 단계는 호출하는 곳이 정한다(2 또는 3).
  const Heading = `h${headingLevel}` as const;
  return (
    // 구역 이름은 "최근 본 상품"
    <section aria-label="최근 본 상품" className="flex flex-col gap-4">
      <Heading className="mono-label">[Recently viewed]</Heading>
      {/* 여섯 칸(작은 화면은 세 칸) 격자 */}
      <ul className="grid grid-cols-3 gap-3 sm:grid-cols-6">
        {items.map((product) => (
          <li key={product.id}>
            {/* 상품 상세로 가는 링크 */}
            <Link
              href={`/product/${product.slug}`}
              className="flex flex-col gap-2 rounded-md border border-white/10 p-2 text-xs hover:border-white/40"
            >
              {/* 그림 칸 */}
              <span className="grid aspect-square place-items-center rounded bg-black/40 text-cream">
                <GearArt slug={product.slug} className="h-4/5 w-4/5" />
              </span>
              {/* 상품 이름(두 줄까지) */}
              <span className="line-clamp-2">{product.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
