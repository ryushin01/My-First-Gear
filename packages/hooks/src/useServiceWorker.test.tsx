// useServiceWorker 테스트. 프로덕션에서만 등록하는지, 등록에 실패해도 화면이 멀쩡한지 본다.
import { cleanup, render } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { useServiceWorker } from "./useServiceWorker";

/** 훅만 부르고 아무것도 그리지 않는 컴포넌트. */
function App() {
  useServiceWorker();
  return null;
}

/** 가짜 register. 성공한 것처럼 Promise를 돌려준다. */
const register = vi.fn(() => Promise.resolve());

// 바꿔 둔 환경 변수·전역(navigator)과 호출 기록을 테스트마다 되돌린다.
afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  register.mockClear();
});

it("프로덕션 빌드에서만 사이트 전체 범위로 서비스 워커를 등록한다(개발 서버는 HMR과 겹치지 않게 건너뜀)", () => {
  // jsdom에는 서비스 워커가 없으므로 navigator를 복사해 serviceWorker만 끼워 넣는다.
  vi.stubGlobal("navigator", { ...navigator, serviceWorker: { register } });
  // 개발 모드에서는 등록하지 않아야 한다(next dev의 화면 갱신과 겹치지 않게).
  vi.stubEnv("NODE_ENV", "development");
  render(<App />);
  expect(register).not.toHaveBeenCalled();

  vi.stubEnv("NODE_ENV", "production");
  render(<App />);
  // scope "/": 사이트 전체 주소를 이 서비스 워커가 맡는다는 뜻.
  expect(register).toHaveBeenCalledWith("/sw.js", { scope: "/" });
});

// 사파리 개인 정보 보호 모드처럼 등록이 거부돼도 앱은 계속 돌고, 경고만 남겨야 한다.
it("등록에 실패해도 화면은 그대로 쓰고 경고만 남긴다", async () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  register.mockImplementationOnce(() => Promise.reject(new Error("SecurityError")));
  vi.stubGlobal("navigator", { ...navigator, serviceWorker: { register } });
  vi.stubEnv("NODE_ENV", "production");
  render(<App />);
  // waitFor: 비동기 catch가 돌 때까지 기다리며 반복해서 확인한다.
  await vi.waitFor(() => expect(warn).toHaveBeenCalled());
});
