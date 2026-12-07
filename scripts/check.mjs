#!/usr/bin/env node
// CI와 같은 검사를 한 명령으로 돌린다. CI(.github/workflows/ci.yml)도 단계별로 이 스크립트를 부른다.
// pnpm check                     정적 검사 → 빌드 → E2E(쇼핑몰, 어드민) → 예산(번들 크기, Lighthouse) → 정적 데모
// pnpm check static              형식·린트(ESLint+Steiger)·스타일 린트(Stylelint)·타입·단위 테스트(커버리지 기준 포함)
// pnpm check build               두 앱 프로덕션 빌드
// pnpm check e2e [shop|admin] [--shard=1/2]   E2E(먼저 build). 앱을 빼면 둘 다
// pnpm check budget              번들 크기(size-limit)와 Lighthouse CI(먼저 build)
// pnpm check demo                정적 데모(Cloudflare Workers(정적 자산)용) 빌드와 데모 E2E. 서버 빌드의 .next를 덮어쓰므로 따로 돌린다
// E2E는 Playwright 브라우저가 필요하다: pnpm --filter shop exec playwright install --with-deps chromium
// 자식 프로세스 실행 함수
import { spawnSync } from "node:child_process";

/** 첫 인자는 단계 이름(기본 all), 나머지는 옵션과 앱 이름 */
const [stage = "all", ...rest] = process.argv.slice(2);
/** --shard=1/2 같은 나눔 옵션 */
const shard = rest.find((arg) => arg.startsWith("--shard="));
/** 앱 이름만 골라낸다. */
const apps = rest.filter((arg) => arg === "shop" || arg === "admin");

/** 한 단계를 실행한다: 제목을 알리고, 명령을 돌려 시간을 재고, 실패하면 그 종료 코드로 끝낸다. */
function run(title, command, args, env = {}) {
  console.log(`\n▶ ${title}: ${[command, ...args].join(" ")}`);
  const started = Date.now();
  // 출력을 그대로 보여 주고, Windows에서는 shell을 쓴다.
  const result = spawnSync(command, args, { stdio: "inherit", env: { ...process.env, ...env }, shell: process.platform === "win32" });
  const seconds = ((Date.now() - started) / 1000).toFixed(0);
  if (result.status !== 0) {
    console.error(`✖ ${title} 실패 (${seconds}초)`);
    process.exit(result.status ?? 1);
  }
  console.log(`✔ ${title} (${seconds}초)`);
}

/** 단계별 명령 모음 */
const stages = {
  // 정적 검사: 형식, 린트, 스타일 린트, 타입, 단위 테스트, 커버리지 표
  static() {
    run("형식", "pnpm", ["format:check"]);
    run("린트", "pnpm", ["lint"]);
    run("스타일 린트", "pnpm", ["lint:css"]);
    run("타입", "pnpm", ["typecheck"]);
    run("단위 테스트·커버리지", "pnpm", ["test"]);
    run("커버리지 표", "node", ["scripts/coverage-summary.mjs"]);
  },
  // 빌드: 두 앱 프로덕션 빌드
  build() {
    run("빌드", "pnpm", ["build"]);
  },
  // E2E: 앱마다(없으면 둘 다) Playwright를 돌리고 나눔 옵션을 넘긴다.
  e2e() {
    for (const app of apps.length ? apps : ["shop", "admin"]) {
      run(`E2E(${app})`, "pnpm", ["--filter", app, "exec", "playwright", "test", ...(shard ? [shard] : [])], { CI: process.env.CI ?? "1" });
    }
  },
  // 정적 데모: 데모 빌드를 만들고 앱마다 데모 E2E를 돌린다.
  demo() {
    run("정적 데모 빌드", "pnpm", ["build:demo"]);
    for (const app of apps.length ? apps : ["shop", "admin"]) {
      run(`데모 E2E(${app})`, "pnpm", ["--filter", app, "test:e2e:demo"], { CI: process.env.CI ?? "1" });
    }
  },
  // 예산: 번들 크기(쇼핑몰·어드민)와 Lighthouse(쇼핑몰)
  budget() {
    run("번들 크기(쇼핑몰)", "pnpm", ["--filter", "shop", "size"]);
    run("번들 크기(어드민)", "pnpm", ["--filter", "admin", "size"]);
    run("Lighthouse(쇼핑몰)", "pnpm", ["--filter", "shop", "lhci"]);
  },
};

// "all"이면 전체 단계를 차례로 돌리고
if (stage === "all") {
  for (const name of ["static", "build", "e2e", "budget", "demo"]) stages[name]();
  // 아는 단계면 그 단계만 돌리고
} else if (stage in stages) {
  stages[stage]();
  // 모르는 단계면 안내하고 실패로 끝낸다.
} else {
  console.error(`알 수 없는 단계: ${stage} (static, build, e2e, budget, demo 중 하나)`);
  process.exit(1);
}
