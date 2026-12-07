// 정적 데모 E2E의 Playwright 설정
// 설정 함수와 기기 프리셋
import { defineConfig, devices } from "@playwright/test";

/** 데모 서버 포트(환경 변수로 바꿀 수 있고 기본은 4311) */
const PORT = Number(process.env.E2E_DEMO_PORT ?? 4311);
// 정적 데모 빌드(Cloudflare Workers(정적 자산)용, 브라우저 DB)를 검사한다. 먼저 `node scripts/static-demo/build.mjs admin`으로 빌드한다.

export default defineConfig({
  // 데모 시험 폴더
  testDir: "./e2e-demo",
  // CI에서는 GitHub 형식, 로컬에서는 목록 형식으로 결과를 보인다.
  reporter: process.env.CI ? "github" : "list",
  // 시험 하나의 제한 시간 60초(브라우저 DB 준비가 느릴 수 있음)
  timeout: 60_000,
  use: {
    // 데스크톱 Chrome 기준으로 돌린다.
    ...devices["Desktop Chrome"],
    // 로컬에서는 설치된 Chrome을, CI에서는 Playwright 브라우저를 쓴다.
    channel: process.env.CI ? undefined : "chrome",
    // 시험이 접속할 주소
    baseURL: `http://localhost:${PORT}`,
    // 실패한 시험의 추적 기록만 남긴다.
    trace: "retain-on-failure",
  },
  // 시험 전에 정적 데모 파일을 로컬 서버로 띄운다.
  webServer: {
    command: `node ../../scripts/static-demo/serve.mjs admin ${PORT}`,
    // 로그인 화면이 열리면 준비된 것으로 본다.
    url: `http://localhost:${PORT}/login`,
    // 로컬에서는 이미 떠 있는 서버를 재사용한다.
    reuseExistingServer: !process.env.CI,
  },
});
