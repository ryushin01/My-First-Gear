import { afterEach, describe, expect, it, vi } from "vitest";
import { copyLink } from "./copyLink";

afterEach(() => vi.unstubAllGlobals());

describe("공유 주소 복사", () => {
  it("복사하면 무엇을 복사했는지 알려 준다", async () => {
    const writeText = vi.fn(() => Promise.resolve());
    vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText } });
    expect(await copyLink("https://example.test/build?b=x", "견적")).toBe("견적 주소를 복사했습니다.");
    expect(writeText).toHaveBeenCalledWith("https://example.test/build?b=x");
  });

  it("복사할 수 없으면(권한 거부) 주소를 안내에 담아 직접 복사하게 한다", async () => {
    vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText: () => Promise.reject(new Error("NotAllowedError")) } });
    expect(await copyLink("https://example.test/setup?s=y", "셋업")).toBe(
      "복사하지 못했습니다. 이 주소를 직접 복사하세요: https://example.test/setup?s=y",
    );
  });
});
