// 공유 주소 복사 시험
import { afterEach, describe, expect, it, vi } from "vitest";
import { copyLink } from "./copyLink";

// 시험마다 바꿔 둔 전역 값(navigator)을 되돌린다.
afterEach(() => vi.unstubAllGlobals());

// 공유 주소 복사
describe("공유 주소 복사", () => {
  // 복사하면 무엇을 복사했는지 알려 준다.
  it("복사하면 무엇을 복사했는지 알려 준다", async () => {
    // 클립보드 쓰기를 가짜로 만들어
    const writeText = vi.fn(() => Promise.resolve());
    // navigator에 끼워 넣고
    vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText } });
    // 안내 문구가 "견적 주소를 복사했습니다."이다.
    expect(await copyLink("https://example.test/build?b=x", "견적")).toBe("견적 주소를 복사했습니다.");
    // 클립보드에 그 주소가 쓰였다.
    expect(writeText).toHaveBeenCalledWith("https://example.test/build?b=x");
  });

  // 복사할 수 없으면(권한 거부) 주소를 안내에 담아 직접 복사하게 한다.
  it("복사할 수 없으면(권한 거부) 주소를 안내에 담아 직접 복사하게 한다", async () => {
    // 클립보드 쓰기가 거절되는 경우를 흉내 낸다.
    vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText: () => Promise.reject(new Error("NotAllowedError")) } });
    expect(await copyLink("https://example.test/setup?s=y", "셋업")).toBe(
      "복사하지 못했습니다. 이 주소를 직접 복사하세요: https://example.test/setup?s=y",
    );
  });
});
