// callAction의 단위 테스트. 서버 액션이 성공·실패·이동(redirect)할 때 화면 쪽이 받는 값을 확인한다.
// vitest: describe(묶음)·it(한 경우)·expect(기대)·vi(가짜 함수와 감시)를 가져온다.
import { afterEach, describe, expect, it, vi } from "vitest";
import { ACTION_FAILED_MESSAGE, callAction } from "./actions";

// 테스트마다 vi.spyOn으로 바꿔 둔 함수(console.error 등)를 원래대로 돌려 다음 테스트에 새지 않게 한다.
afterEach(() => vi.restoreAllMocks());

describe("callAction", () => {
  // 성공한 결과는 손대지 않고 그대로 돌려줘야 한다.
  it("성공하면 액션의 결과를 그대로 돌려준다", async () => {
    expect(await callAction(async () => ({ ok: true, data: 1 }))).toEqual({ ok: true, data: 1 });
  });

  // 네트워크가 끊겼을 때(fetch 실패)처럼 액션이 던지면, 화면이 보여 줄 안내 문구가 든 실패 객체가 와야 한다.
  it("요청이 실패하면 안내 문구가 든 실패 결과로 바꾼다", async () => {
    // callAction이 오류를 console.error로 남기므로, 테스트 출력이 지저분해지지 않게 잠시 조용히 시킨다.
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(await callAction(() => Promise.reject(new TypeError("Failed to fetch")))).toEqual({ ok: false, message: ACTION_FAILED_MESSAGE });
    // 두 번째 인수(onFail)를 주면 기본 실패 객체 대신 그 함수가 돌려준 값(여기서는 null)이 와야 한다.
    expect(
      await callAction(
        () => Promise.reject(new Error("x")),
        () => null,
      ),
    ).toBeNull();
  });

  // Next의 redirect()는 "오류"처럼 던져지지만 실은 화면 이동 신호다. 삼키면 이동하지 않으므로 그대로 던져야 한다.
  it("Next의 redirect 신호는 실패로 바꾸지 않고 그대로 던진다", async () => {
    // Next가 던지는 신호 모양을 흉내 낸다. digest 문자열이 NEXT_REDIRECT로 시작하는 것이 표식이다.
    const redirect = Object.assign(new Error("NEXT_REDIRECT"), { digest: "NEXT_REDIRECT;replace;/login;307;" });
    // rejects.toBe: 같은 객체가 그대로 다시 던져졌는지 확인한다.
    await expect(callAction(() => Promise.reject(redirect))).rejects.toBe(redirect);
  });
});
