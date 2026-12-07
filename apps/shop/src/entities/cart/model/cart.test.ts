// 장바구니 시험
import { describe, expect, it } from "vitest";
import { addToCart, clearCart, setQuantity } from "./cart";

/** 저장소에 들어 있는 장바구니를 읽는 도우미 */
function stored() {
  return JSON.parse(window.localStorage.getItem("mfg:cart") ?? "[]");
}

// 장바구니
describe("장바구니", () => {
  // 같은 상품은 수량을 늘리고, 조립 서비스는 한 번만 담는다.
  it("같은 상품은 수량을 늘리고, 조립 서비스는 한 번만 담는다", () => {
    // 비우고
    clearCart();
    // 같은 상품을 두 번 담고
    addToCart("p-ssd-001");
    addToCart("p-ssd-001");
    // 조립 서비스를 두 번 담으면
    addToCart("svc-assembly");
    addToCart("svc-assembly");
    // 상품은 수량 2, 서비스는 1이다.
    expect(stored()).toEqual([
      { productId: "p-ssd-001", quantity: 2 },
      { productId: "svc-assembly", quantity: 1 },
    ]);
    // 수량을 0으로 하면 줄이 빠진다.
    setQuantity("p-ssd-001", 0);
    expect(stored()).toEqual([{ productId: "svc-assembly", quantity: 1 }]);
  });
});

// 저장된 장바구니 정리
describe("저장된 장바구니 정리", () => {
  // 배열이 아니면 빈 장바구니로 시작한다.
  it("배열이 아니면 빈 장바구니로 시작한다", async () => {
    const { parseCart } = await import("./cart");
    expect(parseCart({})).toBeNull();
    expect(parseCart("x")).toBeNull();
  });

  // 모양이 다른 줄은 빼고, 같은 상품은 첫 줄만, 수량은 99개까지
  it("모양이 다른 줄은 빼고, 같은 상품은 첫 줄만, 수량은 99개까지", async () => {
    const { parseCart } = await import("./cart");
    expect(
      // 같은 상품 두 줄, 상품 id가 빈 줄, 수량 0, 소수 수량, null, 문자열은 버리고
      parseCart([
        { productId: "p-ssd-001", quantity: 2 },
        { productId: "p-ssd-001", quantity: 5 },
        { productId: "", quantity: 1 },
        { productId: "p-cpu-001", quantity: 0 },
        { productId: "p-gpu-001", quantity: 1.5 },
        null,
        "p-mem-001",
        // 수량이 500인 줄은 99로 줄여 받는다.
        { productId: "p-mem-001", quantity: 500 },
      ]),
    ).toEqual([
      { productId: "p-ssd-001", quantity: 2 },
      { productId: "p-mem-001", quantity: 99 },
    ]);
  });
});
