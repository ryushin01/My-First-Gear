import { expect, it } from "vitest";
import { orderStatusLabel, orderStatusOptions, orderStatusTag } from "./labels";

it("주문 상태마다 이름·색 표시가 있고 선택지는 상태 순서대로다", () => {
  expect(Object.keys(orderStatusTag)).toEqual(Object.keys(orderStatusLabel));
  expect(orderStatusOptions).toEqual(Object.entries(orderStatusLabel).map(([value, label]) => ({ value, label })));
});
