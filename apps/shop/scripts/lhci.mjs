#!/usr/bin/env node
// Lighthouse CI를 빈 포트에서 돌린다. 기준(assertions)과 검사 주소는 lighthouserc.json 그대로 쓰고,
// 포트만 비어 있는 것으로 바꾼다(다른 서버·세션과 겹치지 않게). 결과는 .lighthouseci/에 파일로 남긴다(외부에 올리지 않음).
// 사용: pnpm --filter shop lhci  (먼저 pnpm build)
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { createServer } from "node:net";

const config = JSON.parse(readFileSync(new URL("../lighthouserc.json", import.meta.url), "utf8"));
const port = await new Promise((resolve, reject) => {
  const server = createServer();
  server.once("error", reject);
  server.listen(0, "127.0.0.1", () => {
    const address = server.address();
    server.close(() => resolve(typeof address === "object" && address ? address.port : 0));
  });
});

const urls = config.ci.collect.url.map((url) => {
  const next = new URL(url);
  next.port = String(port);
  return next.href;
});
const args = [
  "exec",
  "lhci",
  "autorun",
  `--collect.startServerCommand=pnpm exec next start -p ${port}`,
  ...urls.map((url) => `--collect.url=${url}`),
  "--upload.target=filesystem",
  "--upload.outputDir=.lighthouseci/reports",
];
console.log(`[lhci] 포트 ${port}에서 ${urls.length}개 주소를 검사합니다.`);
const result = spawnSync("pnpm", args, { stdio: "inherit", shell: process.platform === "win32" });
process.exit(result.status ?? 1);
