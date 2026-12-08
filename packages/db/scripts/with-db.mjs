#!/usr/bin/env node
// 로컬 Postgres(PGlite)를 띄우고 마이그레이션을 적용한 뒤 명령을 실행한다.
// 사용: node packages/db/scripts/with-db.mjs [--persist <dir>] -- <명령> [인자...]
// 명령에는 MFG_DATABASE_URL이 전달된다. 명령이 끝나면 DB도 끈다.
import { spawn } from "node:child_process";
import { startLocalDb } from "./local-db.mjs";

const args = process.argv.slice(2);
/** -- 앞은 이 스크립트의 옵션, 뒤는 실행할 명령이다. */
const sep = args.indexOf("--");
const opts = sep === -1 ? [] : args.slice(0, sep);
const command = sep === -1 ? args : args.slice(sep + 1);
const persistAt = opts.indexOf("--persist");
const directory = persistAt === -1 ? undefined : opts[persistAt + 1];

/** 최상위 await로 DB가 뜰 때까지 기다린다. */
const db = await startLocalDb({ directory });
console.log(`[with-db] ${db.url} · 마이그레이션 적용 완료`);

// 명령이 없으면 DB만 띄워 두고 Ctrl+C로 끈다.
if (command.length === 0) {
  console.log("[with-db] 명령이 없어 DB만 실행합니다. Ctrl+C로 끕니다.");
  console.log(`MFG_DATABASE_URL=${db.url}`);
  process.on("SIGINT", async () => {
    await db.stop();
    process.exit(0);
  });
} else {
  // 명령을 자식 프로세스로 실행하고 DB 주소를 환경 변수로 넘긴다.
  const child = spawn(command[0], command.slice(1), {
    stdio: "inherit",
    env: { ...process.env, MFG_DATABASE_URL: db.url },
    shell: process.platform === "win32",
  });
  // 명령이 끝나면 DB를 끄고 같은 종료 코드로 끝낸다.
  child.on("exit", async (code) => {
    await db.stop();
    process.exit(code ?? 0);
  });
  for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => child.kill(signal));
}
