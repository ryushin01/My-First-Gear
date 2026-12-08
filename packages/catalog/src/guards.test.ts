import { describe, expect, it } from "vitest";
import { isOneOf } from "./guards";

describe("isOneOf", () => {
  const statuses = ["paid", "shipped"] as const;

  it("목록에 든 문자열만 통과시킨다", () => {
    expect(isOneOf(statuses, "paid")).toBe(true);
    expect(isOneOf(statuses, "lost")).toBe(false);
  });

  it("문자열이 아닌 값(주소에 없는 값, 파일 등)은 거른다", () => {
    expect(isOneOf(statuses, undefined)).toBe(false);
    expect(isOneOf(statuses, null)).toBe(false);
    expect(isOneOf(statuses, 1)).toBe(false);
  });
});
