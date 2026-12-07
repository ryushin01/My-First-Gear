import Link from "next/link";
import { getCategory, type Product } from "@mfg/catalog";
import { GearArt } from "@mfg/gear-art";
import { ArtTransition } from "./ArtTransition";
import { PriceTag } from "./PriceTag";
import { BrandName, EnglishName } from "./ProductNames";

/** 목록용 상품 카드. 카드 전체가 하나의 링크다. */
export function ProductCard({ product, headingLevel = 3 }: { product: Product; headingLevel?: 2 | 3 | 4 }) {
  const Heading = `h${headingLevel}` as const;
  const category = getCategory(product.categoryId);
  const soldOut = product.stock === 0;

  return (
    <article className="group relative flex h-full flex-col gap-3 border border-white/15 bg-ink-deep/80 p-4 transition-colors hover:border-cream">
      <div className="relative grid aspect-square place-items-center overflow-hidden bg-black/50 text-cream">
        <ArtTransition slug={product.slug}>
          <GearArt slug={product.slug} className="h-4/5 w-4/5" />
        </ArtTransition>
        <span className="hud-tag absolute left-2 top-2 text-[11px]">{category.code}</span>
        {soldOut && <span className="hud-tag absolute right-2 top-2 text-[11px]">품절</span>}
        {product.purchaseMode === "consult" && (
          <span className="absolute right-2 top-2 border border-cream/70 px-1.5 font-mono text-[11px] leading-5 text-cream">상담</span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1">
        <p className="font-mono text-xs uppercase text-label">
          <BrandName product={product} />
        </p>
        <Heading className="text-base font-medium leading-snug">
          <Link href={`/product/${product.slug}`} className="after:absolute after:inset-0 after:content-['']">
            {product.name}
          </Link>
        </Heading>
        <EnglishName product={product} className="font-mono text-xs leading-snug text-label" />
        <p className="text-sm text-mute-200">{product.tagline}</p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <PriceTag product={product} />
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
