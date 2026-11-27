import { defineConfig, devices } from "@playwright/test";

const SHOP = Number(process.env.E2E_SHOP_PORT ?? 3210);
const ADMIN = Number(process.env.E2E_ADMIN_PORT ?? 3211);
/** `.env`·DB 연결 문자열 없이 띄우는 어드민(데모 DB). e2e/no-env.spec.ts만 씁니다. */
const NO_ENV = Number(process.env.E2E_ADMIN_NO_ENV_PORT ?? 3212);
const NO_ENV_SPEC = /no-env\.spec\.ts/;

/** 어드민과 쇼핑몰을 같은 로컬 DB로 띄워 함께 검사한다. 두 앱 모두 먼저 빌드해 둔다. */
export default defineConfig({
  testDir: "./e2e",
  workers: 1,
  reporter: process.env.CI ? "github" : "list",
  use: { baseURL: `http://localhost:${ADMIN}`, trace: "retain-on-failure" },
  projects: [
    { name: "desktop", testIgnore: NO_ENV_SPEC, use: { ...devices["Desktop Chrome"], channel: process.env.CI ? undefined : "chrome" } },
    { name: "mobile", testIgnore: NO_ENV_SPEC, use: { ...devices["Pixel 7"], channel: process.env.CI ? undefined : "chrome" } },
    {
      name: "no-env",
      testMatch: NO_ENV_SPEC,
      use: { ...devices["Desktop Chrome"], channel: process.env.CI ? undefined : "chrome", baseURL: `http://localhost:${NO_ENV}` },
    },
    // README 화면 촬영(pnpm screenshots). 화면 파일을 덮어쓰므로 SCREENSHOTS=1일 때만 넣습니다.
    ...(process.env.SCREENSHOTS === "1"
      ? [{ name: "screenshots", testMatch: /readme\.screenshots\.ts/, use: { ...devices["Desktop Chrome"] } }]
      : []),
  ],
  webServer: [
    {
      command: "node ../../packages/db/scripts/with-db.mjs -- node e2e/serve-both.mjs",
      url: `http://localhost:${ADMIN}/login`,
      reuseExistingServer: false,
      env: { E2E_SHOP_PORT: String(SHOP), E2E_ADMIN_PORT: String(ADMIN) },
    },
    {
      command: `pnpm exec next start --port ${NO_ENV}`,
      // 데모 DB가 뜬 뒤에 답하는 주소로 준비를 확인한다.
      url: `http://localhost:${NO_ENV}/api/demo-status`,
      reuseExistingServer: false,
      // 연결 문자열과 비밀값을 모두 비워 `.env`가 없는 것과 같게 띄웁니다.
      env: { MFG_DATABASE_URL: "", DATABASE_URL: "", MFG_ADMIN_SECRET: "", MFG_ADMIN_PASSWORD: "", MFG_REVALIDATE_SECRET: "", MFG_SHOP_URL: "" },
    },
  ],
});
