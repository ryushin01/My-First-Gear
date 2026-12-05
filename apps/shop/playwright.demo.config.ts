import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.E2E_DEMO_PORT ?? 4310);

/** 정적 데모 빌드(Cloudflare Workers(정적 자산)용, 브라우저 DB)를 검사한다. 먼저 `node scripts/static-demo/build.mjs shop`으로 빌드한다. */
export default defineConfig({
  testDir: "./e2e-demo",
  reporter: process.env.CI ? "github" : "list",
  timeout: 60_000,
  use: {
    ...devices["Desktop Chrome"],
    channel: process.env.CI ? undefined : "chrome",
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
  },
  webServer: {
    command: `node ../../scripts/static-demo/serve.mjs shop ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
  },
});
