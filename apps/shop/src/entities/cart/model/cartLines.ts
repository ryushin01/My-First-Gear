// 클라이언트 모듈
"use client";

// 상품·서비스 조회, 배송비 계산, 상품 타입
import { getProductById, getService, shippingFee, type Product } from "@mfg/catalog";
// 판매 정보가 반영된 카탈로그 읽기 훅(다른 엔티티에 열어 둔 공개 API)
import { useCatalog } from "@/entities/product/@x/cart";
// 장바구니 읽기 훅과 줄 타입
import { useCart, type CartLine } from "./cart";

/** 풀어 낸 줄: 상품과 조립 서비스를 같은 모양으로 다룬다. */
export type ResolvedLine = {
  id: string;
  name: string;
  price: number;
  quantity: number;
  // 종류: 상품 또는 서비스
  kind: "product" | "service";
  // 상품일 때만 있는 값: slug, 재고, 상품 전체
  slug?: string;
  stock?: number;
  product?: Product;
};

/** 장바구니 줄 하나를 풀어 낸다. 상품도 서비스도 아니면 null */
function resolveLine(line: CartLine, catalog: Product[]): ResolvedLine | null {
  // 상품 id로 카탈로그에서 찾는다.
  const product = getProductById(line.productId, catalog);
  if (product) {
    return {
      id: product.id,
      name: product.name,
      price: product.price,
      quantity: line.quantity,
      kind: "product",
      slug: product.slug,
      stock: product.stock,
      product,
    };
  }
  // 상품이 아니면 조립 서비스에서 찾는다.
  const service = getService(line.productId);
  if (service) {
    return { id: service.id, name: `조립 서비스 · ${service.name}`, price: service.price, quantity: line.quantity, kind: "service" };
  }
  return null;
}

/** 장바구니 줄을 상품 정보와 금액까지 푼다. (결제 화면이 다시 보낼 요청의 줄을 보여 줄 때도 쓴다) */
export function summarizeCart(cart: CartLine[], catalog: Product[]) {
  // 풀 수 없는 줄(없는 상품)은 뺀다.
  const lines = cart.map((line) => resolveLine(line, catalog)).filter((line): line is ResolvedLine => line !== null);
  // 소계 = 줄마다 가격 × 수량의 합
  const subtotal = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
  // 소계에 따른 배송비
  const shipping = shippingFee(subtotal);
  // 합계와 조립 서비스 포함 여부까지 함께 돌려준다.
  return { lines, subtotal, shipping, total: subtotal + shipping, hasAssembly: lines.some((l) => l.id === "svc-assembly") };
}

/** 장바구니를 상품 정보와 금액까지 풀어서 돌려준다. */
export function useCartSummary() {
  return summarizeCart(useCart(), useCatalog());
}
