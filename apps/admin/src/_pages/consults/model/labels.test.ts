import { expect, it } from "vitest";
import { consultStatusLabel } from "./labels";

it("구매 상담 상태마다 화면에 보일 이름이 있다", () => {
  expect(Object.values(consultStatusLabel)).toEqual(["새 신청", "연락함", "종료"]);
});
