// 링크
import Link from "next/link";
// 분류 조회와 상품 타입
import { getCategory, type Product } from "@mfg/catalog";
// 상품 그림
import { GearArt } from "@mfg/gear-art";
// 그림 화면 전환
import { ArtTransition } from "./ArtTransition";
// 가격 표시
import { PriceTag } from "./PriceTag";
// 브랜드·영문 이름
import { BrandName, EnglishName } from "./ProductNames";
/** 목록용 상품 카드. 카드 전체가 하나의 링크다. */

export function ProductCard({ product, headingLevel = 3 }: { product: Product; headingLevel?: 2 | 3 | 4 }) {
  // 제목 단계는 호출하는 곳이 정한다(2~4).
  const Heading = `h${headingLevel}` as const;
  // 상품의 분류
  const category = getCategory(product.categoryId);
  // 품절 여부
  const soldOut = product.stock === 0;

  return (
    // 카드 틀
    <article className="group relative flex h-full flex-col gap-3 border border-white/15 bg-ink-deep/80 p-4 transition-colors hover:border-cream">
      {/* 그림 칸 */}
      <div className="relative grid aspect-square place-items-center overflow-hidden bg-black/50 text-cream">
        {/* 그림은 상세 화면의 그림과 이어지게 감싼다. */}
        <ArtTransition slug={product.slug}>
          <GearArt slug={product.slug} className="h-4/5 w-4/5" />
        </ArtTransition>
        {/* 분류 코드 표시 */}
        <span className="hud-tag absolute left-2 top-2 text-[11px]">{category.code}</span>
        {/* 품절이면 표시한다. */}
        {soldOut && <span className="hud-tag absolute right-2 top-2 text-[11px]">품절</span>}
        {/* 상담으로만 파는 상품은 "상담" 표시를 한다. */}
        {product.purchaseMode === "consult" && (
          <span className="absolute right-2 top-2 border border-cream/70 px-1.5 font-mono text-[11px] leading-5 text-cream">상담</span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1">
        {/* 브랜드 */}
        <p className="font-mono text-xs uppercase text-label">
          <BrandName product={product} />
        </p>
        {/* 상품 이름. 링크의 눌리는 영역을 카드 전체로 넓힌다. */}
        <Heading className="text-base font-medium leading-snug">
          <Link href={`/product/${product.slug}`} className="after:absolute after:inset-0 after:content-['']">
            {product.name}
          </Link>
        </Heading>
        {/* 영문 이름 */}
        <EnglishName product={product} className="font-mono text-xs leading-snug text-label" />
        {/* 한 줄 소개 */}
        <p className="text-sm text-mute-200">{product.tagline}</p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          {/* 가격 */}
          <PriceTag product={product} />
          {/* 평점과 후기 수. 별은 장식이라 숨기고 보조기기에는 글로 읽힌다. */}
          <p className="shrink-0 font-mono text-xs text-label">
            <span aria-hidden="true">★</span>
            <span className="sr-only">평점</span> {product.rating.toFixed(1)}
            <span className="sr-only">, 후기 {product.reviewCount}개</span>
          </p>
        </div>
      </div>
    </article>
  );
}
