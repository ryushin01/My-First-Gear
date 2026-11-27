import { expect, it } from "vitest";
import { ADMIN_LINKS, isCurrentPath } from "./links";

it("대시보드는 정확히 같을 때만, 다른 메뉴는 하위 주소까지 현재 메뉴로 본다", () => {
  expect(isCurrentPath("/", "/")).toBe(true);
  expect(isCurrentPath("/orders", "/")).toBe(false);
  expect(isCurrentPath("/orders/MFG-1", "/orders")).toBe(true);
  expect(isCurrentPath("/products", "/orders")).toBe(false);
  expect(new Set(ADMIN_LINKS.map((l) => l.href)).size).toBe(ADMIN_LINKS.length);
});
