// 쇼핑몰 E2E의 Playwright 설정: 데스크톱·모바일·.env 없음 세 가지 환경을 돌린다.
// 설정 함수와 기기 프리셋
import { defineConfig, devices } from "@playwright/test";

/**
 * 시험용 서버 포트(환경 변수로 바꿀 수 있다)
 * `.env`·DB 연결 문자열 없이 띄우는 서버(데모 DB). e2e/no-env.spec.ts만 씁니다.
 */
const PORT = Number(process.env.E2E_PORT ?? 3100);
const NO_ENV_PORT = Number(process.env.E2E_NO_ENV_PORT ?? 3102);
/** .env 없음 전용 시험 파일을 가리키는 패턴 */
const NO_ENV = /no-env\.spec\.ts/;

// 프로덕션 빌드(next start)를 띄워 검사한다.
export default defineConfig({
  // 시험 폴더
  testDir: "./e2e",
  // 파일 안의 시험을 서로 병렬로 돌린다.
  fullyParallel: true,
  // CI에서는 GitHub 형식, 로컬에서는 목록 형식으로 결과를 보인다.
  reporter: process.env.CI ? "github" : "list",
  // 쇼핑몰 주소를 기본으로 하고, 실패한 시험의 추적 기록만 남긴다.
  use: { baseURL: `http://localhost:${PORT}`, trace: "retain-on-failure" },
  // 시험 환경 목록
  projects: [
    // 데스크톱 Chrome. .env 없음 시험은 뺀다.
    { name: "desktop", testIgnore: NO_ENV, use: { ...devices["Desktop Chrome"], channel: process.env.CI ? undefined : "chrome" } },
    // 모바일(Pixel 7 크기)
    { name: "mobile", testIgnore: NO_ENV, use: { ...devices["Pixel 7"], channel: process.env.CI ? undefined : "chrome" } },
    // .env 없음 환경: 따로 띄운 서버 주소로 접속한다.
    {
      name: "no-env",
      testMatch: NO_ENV,
      use: { ...devices["Desktop Chrome"], channel: process.env.CI ? undefined : "chrome", baseURL: `http://localhost:${NO_ENV_PORT}` },
    },
  ],
  // 시험 전에 띄울 서버 두 개
  webServer: [
    {
      // 로컬 DB와 함께 프로덕션 서버를 띄운다.
      command: `node ../../packages/db/scripts/with-db.mjs -- pnpm exec next start --port ${PORT}`,
      // 서버가 열리면 준비된 것으로 본다.
      url: `http://localhost:${PORT}`,
      // 로컬에서는 이미 떠 있는 서버를 재사용한다.
      reuseExistingServer: !process.env.CI,
    },
    {
      // .env 없는 서버
      // 데모 DB가 뜬 뒤에 답하는 주소로 준비를 확인한다.
      command: `pnpm exec next start --port ${NO_ENV_PORT}`,
      url: `http://localhost:${NO_ENV_PORT}/api/demo-status`,
      reuseExistingServer: !process.env.CI,
      // 연결 문자열과 비밀값을 모두 비워 `.env`가 없는 것과 같게 띄웁니다.
      env: { MFG_DATABASE_URL: "", DATABASE_URL: "", DATABASE_URL_UNPOOLED: "", MFG_SESSION_SECRET: "", MFG_REVALIDATE_SECRET: "" },
    },
  ],
});
