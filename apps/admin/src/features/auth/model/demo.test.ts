import { afterEach, expect, it, vi } from "vitest";
import { DEMO_PASSWORD_HINT, usesDemoPassword } from "./demo";

afterEach(() => vi.unstubAllEnvs());

it("운영 비밀번호를 정하지 않았거나 데모 값이면 데모 비밀번호를 쓰는 중이다", () => {
  vi.stubEnv("MFG_ADMIN_PASSWORD", "");
  expect(usesDemoPassword()).toBe(true);
  vi.stubEnv("MFG_ADMIN_PASSWORD", DEMO_PASSWORD_HINT);
  expect(usesDemoPassword()).toBe(true);
  vi.stubEnv("MFG_ADMIN_PASSWORD", "운영-비밀번호");
  expect(usesDemoPassword()).toBe(false);
});
