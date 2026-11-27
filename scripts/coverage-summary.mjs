#!/usr/bin/env node
// 패키지별 Vitest 커버리지(coverage/coverage-summary.json)를 표로 만든다.
// GitHub Actions에서는 실행 요약($GITHUB_STEP_SUMMARY)에, 로컬에서는 화면에 쓴다. 사용: node scripts/coverage-summary.mjs
import { appendFileSync, existsSync, readFileSync } from "node:fs";

const PACKAGES = ["packages/catalog", "packages/db", "packages/hooks", "apps/shop", "apps/admin"];
const KEYS = ["lines", "statements", "functions", "branches"];

const rows = [];
for (const dir of PACKAGES) {
  const file = new URL(`../${dir}/coverage/coverage-summary.json`, import.meta.url);
  if (!existsSync(file)) {
    rows.push(`| \`${dir}\` | 결과 없음 | | | |`);
    continue;
  }
  const { total } = JSON.parse(readFileSync(file, "utf8"));
  rows.push(`| \`${dir}\` | ${KEYS.map((key) => `${total[key].pct}% (${total[key].covered}/${total[key].total})`).join(" | ")} |`);
}

const table = [
  "### 단위 테스트 커버리지 (Vitest, v8)",
  "",
  "| 패키지 | 줄 | 문장 | 함수 | 분기 |",
  "|---|---|---|---|---|",
  ...rows,
  "",
  "로직 계층(packages/catalog·db·hooks 전체, 두 앱의 `model`·`shared/lib`·어드민 `shared/api`)은 80% 이상, 앱 전체는 1.9.2 기준선 이상이어야 통과합니다.",
  "",
].join("\n");

if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, table);
console.log(table);
