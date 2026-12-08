#!/usr/bin/env node
// 패키지별 Vitest 커버리지(coverage/coverage-summary.json)를 표로 만든다.
// GitHub Actions에서는 실행 요약($GITHUB_STEP_SUMMARY)에, 로컬에서는 화면에 쓴다. 사용: node scripts/coverage-summary.mjs
// 파일 읽기·쓰기 함수
import { appendFileSync, existsSync, readFileSync } from "node:fs";

/** 표에 넣을 패키지 목록 */
const PACKAGES = ["packages/catalog", "packages/db", "packages/hooks", "apps/shop", "apps/admin"];
/** 표의 열: 줄, 문장, 함수, 분기 */
const KEYS = ["lines", "statements", "functions", "branches"];

/** 표의 행들 */
const rows = [];
// 패키지마다
for (const dir of PACKAGES) {
  // 커버리지 요약 파일을 찾아
  const file = new URL(`../${dir}/coverage/coverage-summary.json`, import.meta.url);
  // 없으면 "결과 없음" 행을 넣고
  if (!existsSync(file)) {
    rows.push(`| \`${dir}\` | 결과 없음 | | | |`);
    continue;
  }
  // 있으면 전체(total)의 퍼센트와 (덮인 수/전체 수)를 한 행으로 만든다.
  const { total } = JSON.parse(readFileSync(file, "utf8"));
  rows.push(`| \`${dir}\` | ${KEYS.map((key) => `${total[key].pct}% (${total[key].covered}/${total[key].total})`).join(" | ")} |`);
}

/** 표를 마크다운으로 만든다. */
const table = [
  // 제목
  "### 단위 테스트 커버리지 (Vitest, v8)",
  "",
  // 머리 행과 구분 행
  "| 패키지 | 줄 | 문장 | 함수 | 분기 |",
  "|---|---|---|---|---|",
  // 패키지별 행
  ...rows,
  "",
  // 기준 안내 문구
  "로직 계층(packages/catalog·db·hooks 전체, 두 앱의 `model`·`shared/lib`·어드민 `shared/api`)은 80% 이상, 앱 전체는 1.9.2 기준선 이상이어야 통과합니다.",
  "",
].join("\n");

// GitHub Actions면 실행 요약에 덧붙이고
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, table);
// 화면에도 출력한다.
console.log(table);
