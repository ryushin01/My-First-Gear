// 어드민 세션 확인·비밀번호 비교·액션 보호 시험
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createSessionValue, SESSION_COOKIE } from "../session";

/** next/headers와 next/navigation을 가짜로 바꾸기 위한 공유 상태(모킹보다 먼저 만들어야 한다). */
const mocks = vi.hoisted(() => {
  const state: { cookie: string | undefined; rethrow: ReturnType<typeof vi.fn> } = { cookie: undefined, rethrow: vi.fn() };
  return state;
});
// 쿠키 저장소를 가짜로 바꾼다: 세션 쿠키 이름일 때만 시험이 정한 값을 돌려준다.
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: (name: string) => (name === SESSION_COOKIE && mocks.cookie ? { name, value: mocks.cookie } : undefined) }),
}));
// redirect 신호를 다시 던지는 함수를 가짜로 바꾼다.
vi.mock("next/navigation", () => ({ unstable_rethrow: mocks.rethrow }));

/** 가짜를 등록한 뒤에 시험 대상 모듈을 가져온다. */
const { isAdmin, samePassword } = await import("./admin");
const { guardAction } = await import("./guardAction");

// 시험마다 쿠키와 가짜 함수를 처음 상태로 되돌린다.
beforeEach(() => {
  mocks.cookie = undefined;
  mocks.rethrow.mockReset();
});

// 어드민 세션과 비밀번호
describe("어드민 세션과 비밀번호", () => {
  // 서명이 맞는 세션 쿠키만 어드민으로 본다.
  it("서명이 맞는 세션 쿠키만 어드민으로 본다", async () => {
    // 쿠키가 없으면 어드민이 아니다.
    expect(await isAdmin()).toBe(false);
    // 위조된 값도 아니다.
    mocks.cookie = "위조된-값";
    expect(await isAdmin()).toBe(false);
    // 서명한 값은 어드민이다.
    mocks.cookie = await createSessionValue();
    expect(await isAdmin()).toBe(true);
  });

  // 비밀번호는 길이가 달라도 같은 방식으로 비교한다.
  it("비밀번호는 길이가 달라도 같은 방식으로 비교한다", () => {
    expect(samePassword("demo-admin", "demo-admin")).toBe(true);
    expect(samePassword("demo", "demo-admin")).toBe(false);
    expect(samePassword("", "demo-admin")).toBe(false);
  });
});

// 폼 액션 보호
describe("폼 액션 보호", () => {
  // 예상하지 못한 오류는 로그를 남기고 실패 상태로, Next 신호는 그대로 던진다.
  it("예상하지 못한 오류는 로그를 남기고 실패 상태로, Next 신호는 그대로 던진다", async () => {
    // 정상이면 결과를 그대로 돌려준다.
    expect(
      await guardAction(
        "save",
        async () => 1,
        () => 0,
      ),
    ).toBe(1);
    // 오류 로그를 가로채
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    // 액션이 실패하면
    expect(
      await guardAction(
        "save",
        async () => Promise.reject(new Error("DB 끊김")),
        () => 0,
      ),
      // 실패 상태(0)를 돌려주고
    ).toBe(0);
    // 이름표와 함께 로그를 남긴다.
    expect(error).toHaveBeenCalledWith("[save]", expect.any(Error));
    // redirect 신호처럼 보이는 오류를 만들어
    const signal = new Error("NEXT_REDIRECT");
    // 그 오류일 때만 다시 던지는 가짜 함수로 바꾸면
    mocks.rethrow.mockImplementation((e: unknown) => {
      if (e === signal) throw e;
    });
    // 방어 함수도 그 신호를 삼키지 않고 그대로 던진다.
    await expect(
      guardAction(
        "login",
        async () => Promise.reject(signal),
        () => 0,
      ),
    ).rejects.toBe(signal);
  });
});
