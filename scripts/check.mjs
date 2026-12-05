#!/usr/bin/env node
// CI와 같은 검사를 한 명령으로 돌린다. CI(.github/workflows/ci.yml)도 단계별로 이 스크립트를 부른다.
//
//   pnpm check                     정적 검사 → 빌드 → E2E(쇼핑몰, 어드민) → 예산(번들 크기, Lighthouse) → 정적 데모
//   pnpm check static              형식·린트(ESLint+Steiger)·스타일 린트(Stylelint)·타입·단위 테스트(커버리지 기준 포함)
//   pnpm check build               두 앱 프로덕션 빌드
//   pnpm check e2e [shop|admin] [--shard=1/2]   E2E(먼저 build). 앱을 빼면 둘 다
//   pnpm check budget              번들 크기(size-limit)와 Lighthouse CI(먼저 build)
//   pnpm check demo                정적 데모(Cloudflare Workers(정적 자산)용) 빌드와 데모 E2E. 서버 빌드의 .next를 덮어쓰므로 따로 돌린다
//
// E2E는 Playwright 브라우저가 필요하다: pnpm --filter shop exec playwright install --with-deps chromium
import { spawnSync } from "node:child_process";

const [stage = "all", ...rest] = process.argv.slice(2);
const shard = rest.find((arg) => arg.startsWith("--shard="));
const apps = rest.filter((arg) => arg === "shop" || arg === "admin");

function run(title, command, args, env = {}) {
  console.log(`\n▶ ${title}: ${[command, ...args].join(" ")}`);
  const started = Date.now();
  const result = spawnSync(command, args, { stdio: "inherit", env: { ...process.env, ...env }, shell: process.platform === "win32" });
  const seconds = ((Date.now() - started) / 1000).toFixed(0);
  if (result.status !== 0) {
    console.error(`✖ ${title} 실패 (${seconds}초)`);
    process.exit(result.status ?? 1);
  }
  console.log(`✔ ${title} (${seconds}초)`);
}

const stages = {
  static() {
    run("형식", "pnpm", ["format:check"]);
    run("린트", "pnpm", ["lint"]);
    run("스타일 린트", "pnpm", ["lint:css"]);
    run("타입", "pnpm", ["typecheck"]);
    run("단위 테스트·커버리지", "pnpm", ["test"]);
    run("커버리지 표", "node", ["scripts/coverage-summary.mjs"]);
  },
  build() {
    run("빌드", "pnpm", ["build"]);
  },
  e2e() {
    for (const app of apps.length ? apps : ["shop", "admin"]) {
      run(`E2E(${app})`, "pnpm", ["--filter", app, "exec", "playwright", "test", ...(shard ? [shard] : [])], { CI: process.env.CI ?? "1" });
    }
  },
  demo() {
    run("정적 데모 빌드", "pnpm", ["build:demo"]);
    for (const app of apps.length ? apps : ["shop", "admin"]) {
      run(`데모 E2E(${app})`, "pnpm", ["--filter", app, "test:e2e:demo"], { CI: process.env.CI ?? "1" });
    }
  },
  budget() {
    run("번들 크기(쇼핑몰)", "pnpm", ["--filter", "shop", "size"]);
    run("번들 크기(어드민)", "pnpm", ["--filter", "admin", "size"]);
    run("Lighthouse(쇼핑몰)", "pnpm", ["--filter", "shop", "lhci"]);
  },
};

if (stage === "all") {
  for (const name of ["static", "build", "e2e", "budget", "demo"]) stages[name]();
} else if (stage in stages) {
  stages[stage]();
} else {
  console.error(`알 수 없는 단계: ${stage} (static, build, e2e, budget, demo 중 하나)`);
  process.exit(1);
}
