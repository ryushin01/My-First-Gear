import { cleanup, render } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { useServiceWorker } from "./useServiceWorker";

function App() {
  useServiceWorker();
  return null;
}

const register = vi.fn(() => Promise.resolve());

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  register.mockClear();
});

it("프로덕션 빌드에서만 사이트 전체 범위로 서비스 워커를 등록한다(개발 서버는 HMR과 겹치지 않게 건너뜀)", () => {
  vi.stubGlobal("navigator", { ...navigator, serviceWorker: { register } });
  vi.stubEnv("NODE_ENV", "development");
  render(<App />);
  expect(register).not.toHaveBeenCalled();

  vi.stubEnv("NODE_ENV", "production");
  render(<App />);
  expect(register).toHaveBeenCalledWith("/sw.js", { scope: "/" });
});

it("등록에 실패해도 화면은 그대로 쓰고 경고만 남긴다", async () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  register.mockImplementationOnce(() => Promise.reject(new Error("SecurityError")));
  vi.stubGlobal("navigator", { ...navigator, serviceWorker: { register } });
  vi.stubEnv("NODE_ENV", "production");
  render(<App />);
  await vi.waitFor(() => expect(warn).toHaveBeenCalled());
});
