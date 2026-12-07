// 회원 장바구니·견적 합치기 시험
import { describe, expect, it } from "vitest";
import { mergeBuild, mergeCart } from "./merge";

// 회원 장바구니·견적 합치기
describe("회원 장바구니·견적 합치기", () => {
  // 장바구니는 상품별로 많은 수량을 쓴다.
  it("장바구니는 상품별로 많은 수량을 쓴다", () => {
    // 기기: a 1개, b 3개 / 서버: a 2개, c 1개를 합치면
    expect(
      mergeCart(
        [
          { productId: "a", quantity: 1 },
          { productId: "b", quantity: 3 },
        ],
        [
          { productId: "a", quantity: 2 },
          { productId: "c", quantity: 1 },
        ],
      ),
      // a는 많은 쪽(2), c는 서버 것, b는 기기 것이 된다.
    ).toEqual([
      { productId: "a", quantity: 2 },
      { productId: "c", quantity: 1 },
      { productId: "b", quantity: 3 },
    ]);
  });

  // 견적은 이 기기에 부품이 있으면 그대로, 비어 있으면 서버 것을 쓴다.
  it("견적은 이 기기에 부품이 있으면 그대로, 비어 있으면 서버 것을 쓴다", () => {
    const remote = { parts: { cpu: "p-cpu-001" }, services: [] };
    // 기기에 부품이 없으면 서버 견적을 그대로 돌려주고
    expect(mergeBuild({ parts: {}, services: ["svc-assembly"] }, remote)).toBe(remote);
    // 기기에 부품이 있으면 기기 견적을 그대로 돌려준다.
    const local = { parts: { gpu: "p-gpu-001" }, services: [] };
    expect(mergeBuild(local, remote)).toBe(local);
  });
});
