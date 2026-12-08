// 가격 표시 형식과 상품 타입
import { formatPrice, type Product } from "@mfg/catalog";
// 상품 그림
import { GearArt } from "@mfg/gear-art";
// 브랜드·영문 이름
import { BrandName, EnglishName } from "@/entities/product";

/** 후보 상품에 필요한 정보만 받는다. */
type ProductOptionProps = {
  product: Pick<Product, "id" | "slug" | "brand" | "brandEn" | "name" | "nameEn" | "price" | "stock" | "specs">;
  // 지금 견적·셋업과 맞지 않을 때 보여 줄 말
  warning?: string;
  onSelect: (productId: string) => void;
};

/** 고르기 대화상자의 후보 상품 버튼. 품절이면 누를 수 없다. */
export function ProductOption({ product, warning, onSelect }: ProductOptionProps) {
  return (
    <button
      type="button"
      // 품절이면 비활성화한다.
      disabled={product.stock === 0}
      // 누르면 상품 id를 넘긴다.
      onClick={() => onSelect(product.id)}
      // 그림, 글, 가격 세 칸 격자
      className="grid w-full grid-cols-[64px_1fr_auto] items-center gap-4 rounded-lg border border-white/10 p-3 text-left hover:border-white/40 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {/* 상품 그림 */}
      <GearArt slug={product.slug} className="size-16 rounded-md bg-black/40 p-1" />
      <span className="flex flex-col gap-0.5">
        <span className="font-mono text-[11px] uppercase text-label">
          {/* 브랜드 */}
          <BrandName product={product} />
        </span>
        {/* 상품 이름 */}
        <span>{product.name}</span>
        {/* 영문 이름 */}
        <EnglishName product={product} className="font-mono text-[11px] text-label" />
        {/* 주요 사양 세 개를 점으로 이어 보인다. */}
        <span className="text-xs text-mute-200">
          {product.specs
            .slice(0, 3)
            .map((spec) => spec.value)
            .join(" · ")}
        </span>
        {/* 맞지 않는 이유가 있으면 보인다. */}
        {warning && <span className="text-xs text-brand">{warning}</span>}
        {/* 품절 표시 */}
        {product.stock === 0 && <span className="text-xs text-mute-200">품절</span>}
      </span>
      {/* 가격 */}
      <span className="font-mono text-sm tabular-nums">{formatPrice(product.price)}</span>
    </button>
  );
}
