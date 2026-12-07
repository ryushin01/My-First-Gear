// 구매 상담 상태 이름 시험
import { expect, it } from "vitest";
import { consultStatusLabel } from "./labels";

// 구매 상담 상태마다 화면에 보일 이름이 있다.
it("구매 상담 상태마다 화면에 보일 이름이 있다", () => {
  // 세 상태의 이름이 이 순서대로 있다.
  expect(Object.values(consultStatusLabel)).toEqual(["새 신청", "연락함", "종료"]);
});
