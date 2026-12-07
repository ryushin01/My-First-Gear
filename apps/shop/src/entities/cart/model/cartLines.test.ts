// 장바구니 요약 시험
import { describe, expect, it } from "vitest";
// 무료 배송 기준·배송비와 서비스·상품 조회
import { FREE_SHIPPING_FROM, getService, products, SHIPPING_FEE } from "@mfg/catalog";
import { summarizeCart } from "./cartLines";

/** 무료 배송 기준의 절반보다 싼 상품 */
const cheap = products.find((p) => p.price < FREE_SHIPPING_FROM / 2);
/** 무료 배송 기준 이상인 상품 */
const expensive = products.find((p) => p.price >= FREE_SHIPPING_FROM);

// 장바구니 요약
describe("장바구니 요약", () => {
  // 상품·조립 서비스 줄을 풀어 금액을 내고, 모르는 줄은 뺀다.
  it("상품·조립 서비스 줄을 풀어 금액을 내고, 모르는 줄은 뺀다", () => {
    // 상품이 없으면 시험을 시작하지 않는다.
    if (!expensive) throw new Error("무료 배송 기준 이상인 상품이 필요합니다");
    const assembly = getService("svc-assembly");
    // 비싼 상품 2개, 조립 서비스, 없는 상품을 담아 요약하면
    const summary = summarizeCart(
      [
        { productId: expensive.id, quantity: 2 },
        { productId: "svc-assembly", quantity: 1 },
        { productId: "p-없는-상품", quantity: 1 },
      ],
      products,
    );
    // 줄은 상품과 서비스 두 개만 남고
    expect(summary.lines.map((l) => l.kind)).toEqual(["product", "service"]);
    // 서비스 이름은 "조립 서비스 · 이름"이며
    expect(summary.lines[1].name).toBe(`조립 서비스 · ${assembly?.name}`);
    // 소계는 상품 금액 + 서비스 금액이고
    expect(summary.subtotal).toBe(expensive.price * 2 + (assembly?.price ?? 0));
    // 무료 배송 기준 이상이라 배송비는 0이며
    expect(summary.shipping).toBe(0);
    // 합계는 소계와 같고
    expect(summary.total).toBe(summary.subtotal);
    // 조립 서비스가 있다고 표시된다.
    expect(summary.hasAssembly).toBe(true);
  });

  // 무료 배송 기준보다 적으면 배송비를 더하고, 빈 장바구니는 0원
  it("무료 배송 기준보다 적으면 배송비를 더하고, 빈 장바구니는 0원", () => {
    if (!cheap) throw new Error("무료 배송 기준보다 싼 상품이 필요합니다");
    const summary = summarizeCart([{ productId: cheap.id, quantity: 1 }], products);
    // 싼 상품 하나만 담으면
    expect(summary.shipping).toBe(SHIPPING_FEE);
    // 배송비가 더해지고
    expect(summary.total).toBe(cheap.price + SHIPPING_FEE);
    // 합계는 상품 금액 + 배송비이며
    expect(summary.hasAssembly).toBe(false);
    // 빈 장바구니는 모두 0이다.
    expect(summarizeCart([], products)).toMatchObject({ lines: [], subtotal: 0, shipping: 0, total: 0 });
  });
});
