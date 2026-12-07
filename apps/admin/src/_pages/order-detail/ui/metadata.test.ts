// 주문 상세 제목 시험
import { expect, it } from "vitest";
import { generateOrderMetadata } from "./metadata";

// 주문 상세 화면 제목에 주문 번호를 넣는다.
it("주문 상세 화면 제목에 주문 번호를 넣는다", async () => {
  // params는 Promise로 오므로 Promise로 넘긴다.
  expect(await generateOrderMetadata({ params: Promise.resolve({ id: "MFG-261206-000001" }) })).toEqual({ title: "주문 MFG-261206-000001" });
});
