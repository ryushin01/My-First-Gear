// 할인율 계산, 가격 표시 형식, 상품 타입
import { discountRate, formatPrice, type Product } from "@mfg/catalog";

/** 가격 표시. size="lg"는 상세 화면의 큰 가격이다. */
export function PriceTag({ product, size = "md" }: { product: Product; size?: "md" | "lg" }) {
  // 할인율(할인이 없으면 null)
  const rate = discountRate(product);
  // 크기에 따른 글자 크기
  const priceClass = size === "lg" ? "text-3xl md:text-4xl" : "text-base";

  return (
    // 숫자 폭이 같은 글꼴로 가격이 흔들리지 않게 한다.
    <p className="flex flex-wrap items-baseline gap-x-2 font-mono tabular-nums">
      {/* 할인율이 있을 때만 보인다. */}
      {rate !== null && <span className="text-brand">{rate}%</span>}
      {/* 판매가 */}
      <span className={`${priceClass} text-cream`}>
        {/* 보조기기에는 "판매가"를 먼저 읽어 준다. */}
        <span className="sr-only">판매가 </span>
        {formatPrice(product.price)}
      </span>
      {/* 정가는 할인 중일 때만 취소선(<del>)으로 보인다. */}
      {product.listPrice && rate !== null && (
        <del className="text-xs text-mute-200">
          {/* 보조기기에는 "정가"를 먼저 읽어 준다. */}
          <span className="sr-only">정가 </span>
          {formatPrice(product.listPrice)}
        </del>
      )}
    </p>
  );
}
