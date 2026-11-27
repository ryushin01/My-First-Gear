import { describe, expect, it } from "vitest";
import { FREE_SHIPPING_FROM, getService, products, SHIPPING_FEE } from "@mfg/catalog";
import { summarizeCart } from "./cartLines";

const cheap = products.find((p) => p.price < FREE_SHIPPING_FROM / 2);
const expensive = products.find((p) => p.price >= FREE_SHIPPING_FROM);

describe("장바구니 요약", () => {
  it("상품·조립 서비스 줄을 풀어 금액을 내고, 모르는 줄은 뺀다", () => {
    if (!expensive) throw new Error("무료 배송 기준 이상인 상품이 필요합니다");
    const assembly = getService("svc-assembly");
    const summary = summarizeCart(
      [
        { productId: expensive.id, quantity: 2 },
        { productId: "svc-assembly", quantity: 1 },
        { productId: "p-없는-상품", quantity: 1 },
      ],
      products,
    );
    expect(summary.lines.map((l) => l.kind)).toEqual(["product", "service"]);
    expect(summary.lines[1].name).toBe(`조립 서비스 · ${assembly?.name}`);
    expect(summary.subtotal).toBe(expensive.price * 2 + (assembly?.price ?? 0));
    expect(summary.shipping).toBe(0);
    expect(summary.total).toBe(summary.subtotal);
    expect(summary.hasAssembly).toBe(true);
  });

  it("무료 배송 기준보다 적으면 배송비를 더하고, 빈 장바구니는 0원", () => {
    if (!cheap) throw new Error("무료 배송 기준보다 싼 상품이 필요합니다");
    const summary = summarizeCart([{ productId: cheap.id, quantity: 1 }], products);
    expect(summary.shipping).toBe(SHIPPING_FEE);
    expect(summary.total).toBe(cheap.price + SHIPPING_FEE);
    expect(summary.hasAssembly).toBe(false);
    expect(summarizeCart([], products)).toMatchObject({ lines: [], subtotal: 0, shipping: 0, total: 0 });
  });
});
