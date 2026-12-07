// isOneOf 타입 가드 테스트.
import { describe, expect, it } from "vitest";
import { isOneOf } from "./guards";

describe("isOneOf", () => {
  // as const를 붙여야 배열이 string[]이 아니라 readonly ["paid", "shipped"]로 추론된다.
  const statuses = ["paid", "shipped"] as const;

  it("목록에 든 문자열만 통과시킨다", () => {
    expect(isOneOf(statuses, "paid")).toBe(true);
    expect(isOneOf(statuses, "lost")).toBe(false);
  });

  // FormData.get은 값이 없으면 null, 파일이면 File을 돌려준다. 그런 값도 안전하게 걸러야 한다.
  it("문자열이 아닌 값(주소에 없는 값, 파일 등)은 거른다", () => {
    expect(isOneOf(statuses, undefined)).toBe(false);
    expect(isOneOf(statuses, null)).toBe(false);
    expect(isOneOf(statuses, 1)).toBe(false);
  });
});
