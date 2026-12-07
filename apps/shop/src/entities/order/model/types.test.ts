// 주문 상태·결제 수단 이름 시험
import { expect, it } from "vitest";
import { orderStatusLabel, paymentMethods } from "./types";

// 모든 주문 상태와 결제 수단에 화면에 보일 한국어 이름이 있고, 결제는 모두 모의 결제로 표시한다.
it("모든 주문 상태와 결제 수단에 화면에 보일 한국어 이름이 있고, 결제는 모두 모의 결제로 표시한다", () => {
  // 상태 이름이 모두 비어 있지 않고
  expect(Object.values(orderStatusLabel).every((label) => label.length > 0)).toBe(true);
  // 결제 수단 값이 겹치지 않으며
  expect(new Set(paymentMethods.map((m) => m.value)).size).toBe(paymentMethods.length);
  // 모두 "(모의)"가 붙어 있다.
  expect(paymentMethods.every((m) => m.label.includes("(모의)"))).toBe(true);
});
