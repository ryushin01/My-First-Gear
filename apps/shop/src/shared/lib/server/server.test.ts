// 요청자 IP 읽기와 폼 액션 보호 시험
import { beforeEach, describe, expect, it, vi } from "vitest";

/** next/headers·next/navigation을 가짜로 바꾸기 위한 공유 상태(모킹보다 먼저 만들어야 한다). */
const mocks = vi.hoisted(() => {
  const state: { forwardedFor: string | null; rethrow: ReturnType<typeof vi.fn> } = { forwardedFor: null, rethrow: vi.fn() };
  return state;
});
// 서버 전용 표시 모듈을 시험에서 쓸 수 있게 빈 것으로 바꾼다.
vi.mock("server-only", () => ({}));
// 요청 헤더를 시험이 정한 x-forwarded-for 값으로 대신한다.
vi.mock("next/headers", () => ({ headers: async () => new Headers(mocks.forwardedFor ? { "x-forwarded-for": mocks.forwardedFor } : {}) }));
// redirect 신호를 다시 던지는 함수를 가짜로 바꾼다.
vi.mock("next/navigation", () => ({ unstable_rethrow: mocks.rethrow }));

/** 가짜를 등록한 뒤에 시험 대상 모듈을 가져온다. */
const { clientIp } = await import("./clientIp");
const { guardAction } = await import("./guardAction");

// 시험마다 헤더 값과 가짜 함수를 처음 상태로 되돌린다.
beforeEach(() => {
  mocks.forwardedFor = null;
  mocks.rethrow.mockReset();
});

// 요청한 곳의 IP
describe("요청한 곳의 IP", () => {
  // x-forwarded-for의 첫 값을 쓰고, 같은 컴퓨터(루프백)·없음은 null
  it("x-forwarded-for의 첫 값을 쓰고, 같은 컴퓨터(루프백)·없음은 null", async () => {
    // 여러 주소가 쉼표로 오면 첫 번째를 쓴다.
    mocks.forwardedFor = "203.0.113.7, 10.0.0.1";
    expect(await clientIp()).toBe("203.0.113.7");
    // 루프백 주소 세 가지는 모두 null이다.
    for (const loopback of ["::1", "127.0.0.1", "::ffff:127.0.0.1"]) {
      mocks.forwardedFor = loopback;
      expect(await clientIp()).toBeNull();
    }
    // 헤더가 없어도 null이다.
    mocks.forwardedFor = null;
    expect(await clientIp()).toBeNull();
  });
});

// 폼 액션 보호
describe("폼 액션 보호", () => {
  // 성공하면 결과를 그대로, 예상하지 못한 오류는 로그를 남기고 실패 상태로 돌려준다.
  it("성공하면 결과를 그대로, 예상하지 못한 오류는 로그를 남기고 실패 상태로 돌려준다", async () => {
    expect(
      await guardAction(
        "order",
        async () => "ok",
        () => "fail",
      ),
    ).toBe("ok");
    // 오류 로그를 가로채
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    // 액션이 실패하면
    expect(
      await guardAction(
        "order",
        async () => Promise.reject(new Error("DB 끊김")),
        () => "fail",
      ),
      // 실패 상태를 돌려주고
    ).toBe("fail");
    // 이름표와 함께 로그를 남긴다.
    expect(error).toHaveBeenCalledWith("[order]", expect.any(Error));
  });

  // Next의 redirect·notFound 신호는 그대로 던진다.
  it("Next의 redirect·notFound 신호는 그대로 던진다", async () => {
    // redirect 신호처럼 보이는 오류를 만들고
    const signal = new Error("NEXT_REDIRECT");
    // 그 오류일 때만 다시 던지는 가짜 함수로 바꾸면
    mocks.rethrow.mockImplementation((e: unknown) => {
      if (e === signal) throw e;
    });
    await expect(
      guardAction(
        "login",
        async () => Promise.reject(signal),
        () => "fail",
      ),
      // 방어 함수도 그 신호를 삼키지 않고 그대로 던진다.
    ).rejects.toBe(signal);
  });
});
