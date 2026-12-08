// 어드민 세션 쿠키 시험
import { afterEach, describe, expect, it, vi } from "vitest";
import { createSessionValue, verifySessionValue } from "./session";

describe("어드민 세션 쿠키", () => {
  // 서명한 값은 통과하고, 만료되거나 고친 값은 거절한다.
  it("서명한 값은 통과하고, 만료되거나 고친 값은 거절한다", async () => {
    // 지금 시각을 기준으로
    const now = Date.now();
    // 세션 값을 만들면
    const value = await createSessionValue(now);
    // 바로 검증하면 통과하고
    expect(await verifySessionValue(value, now)).toBe(true);
    // 9시간 뒤(유효 시간 8시간 초과)면 거절한다.
    expect(await verifySessionValue(value, now + 9 * 60 * 60 * 1000)).toBe(false);
    // 만료 시각과 서명으로 나눠서
    const [expires, signature] = value.split(".");
    // 만료 시각만 고치면(서명이 안 맞아) 거절한다.
    expect(await verifySessionValue(`${Number(expires) + 1000}.${signature}`, now)).toBe(false);
    // 값이 없으면 거절한다.
    expect(await verifySessionValue(undefined, now)).toBe(false);
  });

  // 시험마다 바꾼 환경 변수를 되돌린다.
  afterEach(() => vi.unstubAllEnvs());

  // 운영(Vercel)에서 비밀값이 없으면 서명하지 않는다.
  it("운영(Vercel)에서 비밀값이 없으면 서명하지 않는다", async () => {
    // 비밀값을 비우고 운영 환경인 것처럼 만들면
    vi.stubEnv("MFG_ADMIN_SECRET", "");
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("VERCEL", "1");
    // 비밀값이 필요하다는 오류가 난다.
    await expect(createSessionValue()).rejects.toThrow("MFG_ADMIN_SECRET");
  });

  // 이 컴퓨터에서 띄운 빌드는 .env 없이도 로그인할 수 있다.
  it("이 컴퓨터에서 띄운 빌드는 .env 없이도 로그인할 수 있다", async () => {
    vi.stubEnv("MFG_ADMIN_SECRET", "");
    vi.stubEnv("NODE_ENV", "production");
    // Vercel이 아닌 운영 빌드(이 컴퓨터)는
    vi.stubEnv("VERCEL", "");
    const value = await createSessionValue();
    // 로컬 전용 값으로 서명하고 검증도 통과한다.
    expect(await verifySessionValue(value)).toBe(true);
  });
});
