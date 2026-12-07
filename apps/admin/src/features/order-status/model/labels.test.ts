// 주문 상태 이름·색·선택지 시험
import { expect, it } from "vitest";
import { orderStatusLabel, orderStatusOptions, orderStatusTag } from "./labels";

// 주문 상태마다 이름·색 표시가 있고 선택지는 상태 순서대로다.
it("주문 상태마다 이름·색 표시가 있고 선택지는 상태 순서대로다", () => {
  // 이름 표와 색 표의 키가 같다.
  expect(Object.keys(orderStatusTag)).toEqual(Object.keys(orderStatusLabel));
  // 선택지는 이름 표의 순서를 따른 {값, 이름} 목록이다.
  expect(orderStatusOptions).toEqual(Object.entries(orderStatusLabel).map(([value, label]) => ({ value, label })));
});
