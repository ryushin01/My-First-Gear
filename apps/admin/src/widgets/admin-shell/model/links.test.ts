// 어드민 메뉴 시험
import { expect, it } from "vitest";
import { ADMIN_LINKS, isCurrentPath } from "./links";

// 대시보드는 정확히 같을 때만, 다른 메뉴는 하위 주소까지 현재 메뉴로 본다.
it("대시보드는 정확히 같을 때만, 다른 메뉴는 하위 주소까지 현재 메뉴로 본다", () => {
  // / 는 /에서만 현재 메뉴
  expect(isCurrentPath("/", "/")).toBe(true);
  expect(isCurrentPath("/orders", "/")).toBe(false);
  // /orders/MFG-1은 주문 메뉴 아래에 있다.
  expect(isCurrentPath("/orders/MFG-1", "/orders")).toBe(true);
  // 다른 메뉴의 주소는 현재 메뉴가 아니다.
  expect(isCurrentPath("/products", "/orders")).toBe(false);
  // 메뉴 주소가 겹치지 않는다.
  expect(new Set(ADMIN_LINKS.map((l) => l.href)).size).toBe(ADMIN_LINKS.length);
});
