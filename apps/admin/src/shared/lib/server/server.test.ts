import { beforeEach, describe, expect, it, vi } from "vitest";
import { createSessionValue, SESSION_COOKIE } from "../session";

const mocks = vi.hoisted(() => {
  const state: { cookie: string | undefined; rethrow: ReturnType<typeof vi.fn> } = { cookie: undefined, rethrow: vi.fn() };
  return state;
});
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: (name: string) => (name === SESSION_COOKIE && mocks.cookie ? { name, value: mocks.cookie } : undefined) }),
}));
vi.mock("next/navigation", () => ({ unstable_rethrow: mocks.rethrow }));

const { isAdmin, samePassword } = await import("./admin");
const { guardAction } = await import("./guardAction");

beforeEach(() => {
  mocks.cookie = undefined;
  mocks.rethrow.mockReset();
});

describe("어드민 세션과 비밀번호", () => {
  it("서명이 맞는 세션 쿠키만 어드민으로 본다", async () => {
    expect(await isAdmin()).toBe(false);
    mocks.cookie = "위조된-값";
    expect(await isAdmin()).toBe(false);
    mocks.cookie = await createSessionValue();
    expect(await isAdmin()).toBe(true);
  });

  it("비밀번호는 길이가 달라도 같은 방식으로 비교한다", () => {
    expect(samePassword("demo-admin", "demo-admin")).toBe(true);
    expect(samePassword("demo", "demo-admin")).toBe(false);
    expect(samePassword("", "demo-admin")).toBe(false);
  });
});

describe("폼 액션 보호", () => {
  it("예상하지 못한 오류는 로그를 남기고 실패 상태로, Next 신호는 그대로 던진다", async () => {
    expect(
      await guardAction(
        "save",
        async () => 1,
        () => 0,
      ),
    ).toBe(1);
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(
      await guardAction(
        "save",
        async () => Promise.reject(new Error("DB 끊김")),
        () => 0,
      ),
    ).toBe(0);
    expect(error).toHaveBeenCalledWith("[save]", expect.any(Error));
    const signal = new Error("NEXT_REDIRECT");
    mocks.rethrow.mockImplementation((e: unknown) => {
      if (e === signal) throw e;
    });
    await expect(
      guardAction(
        "login",
        async () => Promise.reject(signal),
        () => 0,
      ),
    ).rejects.toBe(signal);
  });
});
