import { expect, it } from "vitest";
import { generateOrderMetadata } from "./metadata";

it("주문 상세 화면 제목에 주문 번호를 넣는다", async () => {
  expect(await generateOrderMetadata({ params: Promise.resolve({ id: "MFG-261206-000001" }) })).toEqual({ title: "주문 MFG-261206-000001" });
});
