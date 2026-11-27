import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.E2E_PORT ?? 3100);
/** `.env`·DB 연결 문자열 없이 띄우는 서버(데모 DB). e2e/no-env.spec.ts만 씁니다. */
const NO_ENV_PORT = Number(process.env.E2E_NO_ENV_PORT ?? 3102);
const NO_ENV = /no-env\.spec\.ts/;

/** 프로덕션 빌드(next start)를 띄워 검사한다. */
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  reporter: process.env.CI ? "github" : "list",
  use: { baseURL: `http://localhost:${PORT}`, trace: "retain-on-failure" },
  projects: [
    { name: "desktop", testIgnore: NO_ENV, use: { ...devices["Desktop Chrome"], channel: process.env.CI ? undefined : "chrome" } },
    { name: "mobile", testIgnore: NO_ENV, use: { ...devices["Pixel 7"], channel: process.env.CI ? undefined : "chrome" } },
    {
      name: "no-env",
      testMatch: NO_ENV,
      use: { ...devices["Desktop Chrome"], channel: process.env.CI ? undefined : "chrome", baseURL: `http://localhost:${NO_ENV_PORT}` },
    },
  ],
  webServer: [
    {
      command: `node ../../packages/db/scripts/with-db.mjs -- pnpm exec next start --port ${PORT}`,
      url: `http://localhost:${PORT}`,
      reuseExistingServer: !process.env.CI,
    },
    {
      command: `pnpm exec next start --port ${NO_ENV_PORT}`,
      // 데모 DB가 뜬 뒤에 답하는 주소로 준비를 확인한다.
      url: `http://localhost:${NO_ENV_PORT}/api/demo-status`,
      reuseExistingServer: !process.env.CI,
      // 연결 문자열과 비밀값을 모두 비워 `.env`가 없는 것과 같게 띄웁니다.
      env: { MFG_DATABASE_URL: "", DATABASE_URL: "", DATABASE_URL_UNPOOLED: "", MFG_SESSION_SECRET: "", MFG_REVALIDATE_SECRET: "" },
    },
  ],
});
