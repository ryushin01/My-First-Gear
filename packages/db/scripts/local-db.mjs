// 로컬·테스트용 Postgres. PGlite(WASM Postgres)를 pg-gateway로 감싸 일반 Postgres처럼 TCP로 접속한다.
// 실제 코드는 앱의 데모 DB와 함께 쓰는 src/localServer.ts에 있다(Node 24가 타입을 지워 바로 읽는다).
import { startPgliteServer } from "../src/localServer.ts";
import { MIGRATIONS_DIR } from "./migrate.mjs";

/**
 * 로컬 DB를 띄우고 마이그레이션을 적용한다.
 * directory를 주면 파일로 남기고, 없으면 메모리에서만 쓴다.
 */
export function startLocalDb({ directory } = {}) {
  return startPgliteServer({ directory, migrationsFolder: MIGRATIONS_DIR });
}
