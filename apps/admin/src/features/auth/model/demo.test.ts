// 데모 비밀번호 사용 여부 시험
import { afterEach, expect, it, vi } from "vitest";
import { DEMO_PASSWORD_HINT, usesDemoPassword } from "./demo";

// 시험마다 바꾼 환경 변수를 되돌린다.
afterEach(() => vi.unstubAllEnvs());

// 운영 비밀번호를 정하지 않았거나 데모 값이면 데모 비밀번호를 쓰는 중이다.
it("운영 비밀번호를 정하지 않았거나 데모 값이면 데모 비밀번호를 쓰는 중이다", () => {
  // 비어 있으면 데모
  vi.stubEnv("MFG_ADMIN_PASSWORD", "");
  expect(usesDemoPassword()).toBe(true);
  // 데모 값과 같아도 데모
  vi.stubEnv("MFG_ADMIN_PASSWORD", DEMO_PASSWORD_HINT);
  expect(usesDemoPassword()).toBe(true);
  // 운영 비밀번호가 따로 있으면 데모가 아니다.
  vi.stubEnv("MFG_ADMIN_PASSWORD", "운영-비밀번호");
  expect(usesDemoPassword()).toBe(false);
});
