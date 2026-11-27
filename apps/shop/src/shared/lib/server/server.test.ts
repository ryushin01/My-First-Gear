import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => {
  const state: { forwardedFor: string | null; rethrow: ReturnType<typeof vi.fn> } = { forwardedFor: null, rethrow: vi.fn() };
  return state;
});
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: async () => new Headers(mocks.forwardedFor ? { "x-forwarded-for": mocks.forwardedFor } : {}) }));
vi.mock("next/navigation", () => ({ unstable_rethrow: mocks.rethrow }));

const { clientIp } = await import("./clientIp");
const { guardAction } = await import("./guardAction");

beforeEach(() => {
  mocks.forwardedFor = null;
  mocks.rethrow.mockReset();
});

describe("요청한 곳의 IP", () => {
  it("x-forwarded-for의 첫 값을 쓰고, 같은 컴퓨터(루프백)·없음은 null", async () => {
    mocks.forwardedFor = "203.0.113.7, 10.0.0.1";
    expect(await clientIp()).toBe("203.0.113.7");
    for (const loopback of ["::1", "127.0.0.1", "::ffff:127.0.0.1"]) {
      mocks.forwardedFor = loopback;
      expect(await clientIp()).toBeNull();
    }
    mocks.forwardedFor = null;
    expect(await clientIp()).toBeNull();
  });
});

describe("폼 액션 보호", () => {
  it("성공하면 결과를 그대로, 예상하지 못한 오류는 로그를 남기고 실패 상태로 돌려준다", async () => {
    expect(
      await guardAction(
        "order",
        async () => "ok",
        () => "fail",
      ),
    ).toBe("ok");
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(
      await guardAction(
        "order",
        async () => Promise.reject(new Error("DB 끊김")),
        () => "fail",
      ),
    ).toBe("fail");
    expect(error).toHaveBeenCalledWith("[order]", expect.any(Error));
  });

  it("Next의 redirect·notFound 신호는 그대로 던진다", async () => {
    const signal = new Error("NEXT_REDIRECT");
    mocks.rethrow.mockImplementation((e: unknown) => {
      if (e === signal) throw e;
    });
    await expect(
      guardAction(
        "login",
        async () => Promise.reject(signal),
        () => "fail",
      ),
    ).rejects.toBe(signal);
  });
});
