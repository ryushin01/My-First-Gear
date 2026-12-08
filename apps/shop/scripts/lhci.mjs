#!/usr/bin/env node
// Lighthouse CI를 빈 포트에서 돌린다. 기준(assertions)과 검사 주소는 lighthouserc.json 그대로 쓰고,
// 포트만 비어 있는 것으로 바꾼다(다른 서버·세션과 겹치지 않게). 결과는 .lighthouseci/에 파일로 남긴다(외부에 올리지 않음).
// 사용: pnpm --filter shop lhci  (먼저 pnpm build)
// 자식 프로세스 실행 함수
import { spawnSync } from "node:child_process";
// 파일 읽기
import { readFileSync } from "node:fs";
// 빈 포트를 찾는 네트워크 도구
import { createServer } from "node:net";

/** Lighthouse 설정 파일(기준과 검사 주소)을 읽는다. */
const config = JSON.parse(readFileSync(new URL("../lighthouserc.json", import.meta.url), "utf8"));
/** 포트 0으로 열어 운영체제가 빈 포트를 골라 주게 한 뒤 */
const port = await new Promise((resolve, reject) => {
  const server = createServer();
  server.once("error", reject);
  server.listen(0, "127.0.0.1", () => {
    // 그 번호를 읽고
    const address = server.address();
    // 서버를 닫아 번호를 돌려준다.
    server.close(() => resolve(typeof address === "object" && address ? address.port : 0));
  });
});

/** 설정의 검사 주소에서 포트만 방금 찾은 것으로 바꾼다. */
const urls = config.ci.collect.url.map((url) => {
  const next = new URL(url);
  next.port = String(port);
  return next.href;
});
/** Lighthouse CI에 넘길 인자 */
const args = [
  "exec",
  "lhci",
  "autorun",
  // 검사할 때 쓸 서버를 그 포트로 띄운다.
  `--collect.startServerCommand=pnpm exec next start -p ${port}`,
  ...urls.map((url) => `--collect.url=${url}`),
  // 결과를 외부에 올리지 않고 파일로 남긴다.
  "--upload.target=filesystem",
  "--upload.outputDir=.lighthouseci/reports",
];
// 어느 포트에서 몇 개 주소를 검사하는지 알린다.
console.log(`[lhci] 포트 ${port}에서 ${urls.length}개 주소를 검사합니다.`);
/** 실행하고 끝날 때까지 기다린다(Windows에서는 shell을 쓴다). */
const result = spawnSync("pnpm", args, { stdio: "inherit", shell: process.platform === "win32" });
// Lighthouse의 종료 코드를 그대로 돌려준다.
process.exit(result.status ?? 1);
