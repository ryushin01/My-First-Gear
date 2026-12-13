// 어드민 E2E의 Playwright 설정: 데스크톱·모바일·.env 없음 세 가지 환경을 돌린다.
// 설정 함수와 기기 프리셋
import { defineConfig, devices } from "@playwright/test";

/** 시험용 쇼핑몰·어드민 포트(환경 변수로 바꿀 수 있다) */
const SHOP = Number(process.env.E2E_SHOP_PORT ?? 3210);
const ADMIN = Number(process.env.E2E_ADMIN_PORT ?? 3211);
/** `.env`·DB 연결 문자열 없이 띄우는 어드민(데모 DB). e2e/no-env.spec.ts만 씁니다. */
const NO_ENV = Number(process.env.E2E_ADMIN_NO_ENV_PORT ?? 3212);
/** `.env`·DB 연결 문자열 없이 띄우는 쇼핑몰(데모 DB). README 촬영(SCREENSHOTS=1)의 오프라인 화면만 씁니다. */
const SHOP_NO_ENV = Number(process.env.E2E_SHOP_NO_ENV_PORT ?? 3213);
/** .env 없음 전용 시험 파일을 가리키는 패턴 */
const NO_ENV_SPEC = /no-env\.spec\.ts/;

// 어드민과 쇼핑몰을 같은 로컬 DB로 띄워 함께 검사한다. 두 앱 모두 먼저 빌드해 둔다.
export default defineConfig({
  // 시험 폴더
  testDir: "./e2e",
  // 서버·DB를 함께 쓰므로 시험을 하나씩 돌린다.
  workers: 1,
  // CI에서는 GitHub 형식, 로컬에서는 목록 형식으로 결과를 보인다.
  reporter: process.env.CI ? "github" : "list",
  // 어드민 주소를 기본으로 하고, 실패한 시험의 추적 기록만 남긴다.
  use: { baseURL: `http://localhost:${ADMIN}`, trace: "retain-on-failure" },
  // 시험 환경 목록
  projects: [
    // 데스크톱 Chrome. .env 없음 시험은 뺀다.
    { name: "desktop", testIgnore: NO_ENV_SPEC, use: { ...devices["Desktop Chrome"], channel: process.env.CI ? undefined : "chrome" } },
    // 모바일(Pixel 7 크기)
    { name: "mobile", testIgnore: NO_ENV_SPEC, use: { ...devices["Pixel 7"], channel: process.env.CI ? undefined : "chrome" } },
    // .env 없음 환경: 따로 띄운 서버 주소로 접속한다.
    {
      name: "no-env",
      testMatch: NO_ENV_SPEC,
      use: { ...devices["Desktop Chrome"], channel: process.env.CI ? undefined : "chrome", baseURL: `http://localhost:${NO_ENV}` },
      // README 화면 촬영(pnpm screenshots). 화면 파일을 덮어쓰므로 SCREENSHOTS=1일 때만 넣습니다.
    },
    ...(process.env.SCREENSHOTS === "1"
      ? [{ name: "screenshots", testMatch: /readme\.screenshots\.ts/, use: { ...devices["Desktop Chrome"] } }]
      : []),
  ],
  // 시험 전에 띄울 서버 두 개
  webServer: [
    {
      // 쇼핑몰과 어드민을 같은 로컬 DB로 함께 띄운다.
      command: "node ../../packages/db/scripts/with-db.mjs -- node e2e/serve-both.mjs",
      // 어드민 로그인 화면이 열리면 준비된 것으로 본다.
      url: `http://localhost:${ADMIN}/login`,
      // 예전 서버를 재사용하지 않는다(항상 새로 띄운다).
      reuseExistingServer: false,
      // 두 서버가 쓸 포트를 넘긴다.
      env: { E2E_SHOP_PORT: String(SHOP), E2E_ADMIN_PORT: String(ADMIN) },
    },
    {
      // .env 없는 어드민 서버
      // 데모 DB가 뜬 뒤에 답하는 주소로 준비를 확인한다.
      command: `pnpm exec next start --port ${NO_ENV}`,
      url: `http://localhost:${NO_ENV}/api/demo-status`,
      // 연결 문자열과 비밀값을 모두 비워 `.env`가 없는 것과 같게 띄웁니다.
      reuseExistingServer: false,
      env: { MFG_DATABASE_URL: "", DATABASE_URL: "", MFG_ADMIN_SECRET: "", MFG_ADMIN_PASSWORD: "", MFG_REVALIDATE_SECRET: "", MFG_SHOP_URL: "" },
    },
    // README 촬영 때만: .env 없는 쇼핑몰(데모 DB 안내 화면). 쇼핑몰 no-env 시험과 같은 값을 비웁니다.
    ...(process.env.SCREENSHOTS === "1"
      ? [
          {
            command: `pnpm --dir ../shop exec next start --port ${SHOP_NO_ENV}`,
            url: `http://localhost:${SHOP_NO_ENV}/api/demo-status`,
            reuseExistingServer: false,
            env: { MFG_DATABASE_URL: "", DATABASE_URL: "", DATABASE_URL_UNPOOLED: "", MFG_SESSION_SECRET: "", MFG_REVALIDATE_SECRET: "" },
          },
        ]
      : []),
  ],
});
