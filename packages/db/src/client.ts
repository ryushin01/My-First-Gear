// DB 연결. 설정한 DB(Neon, 로컬 PGlite 서버)에 접속하고, 닿지 않거나 설정이 없으면 서버 안 임시 데모 DB(PGlite)로 넘어간다.
import { existsSync } from "node:fs";
import { join } from "node:path";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import pg from "pg";
import type { LocalDb } from "./localServer";
import * as schema from "./schema";

/** 질의 함수가 받는 DB. 서버는 node-postgres, 정적 데모 빌드는 브라우저 PGlite(client.demo.ts)라 드라이버를 가리지 않는 타입을 쓴다. */
export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

/** primary: 설정한 DB(Neon, 로컬 PGlite 서버) · demo: 서버 안 임시 데모 DB · none: DB 없음 */
export type DatabaseMode = "primary" | "demo" | "none";

/** 연결 풀은 한 번만 만들어 재사용한다(요청마다 새로 연결하지 않는다). */
let cached: { db: Db; pool: pg.Pool } | null = null;

/** 연결 문자열: MFG_DATABASE_URL(로컬·테스트) → DATABASE_URL(Vercel의 Neon 연동이 넣어 주는 값) */
export function resolveConnectionString(): string | null {
  return process.env.MFG_DATABASE_URL || process.env.DATABASE_URL || null;
}

/**
 * 데모 DB를 쓸 수 있는지. `MFG_DEMO_DB=off`면 끄고(원래 동작: DB가 없으면 "연결할 수 없음" 안내),
 * 빌드 중에는 띄우지 않는다(정적 화면은 코드의 기본 카탈로그로 만든다).
 */
export function demoDatabaseEnabled(): boolean {
  return process.env.MFG_DEMO_DB !== "off" && process.env.NEXT_PHASE !== "phase-production-build";
}

/** DB를 쓸 수 있는지(설정한 DB가 있거나 데모 DB가 켜져 있음). */
export function hasDatabase(): boolean {
  return resolveConnectionString() !== null || demoDatabaseEnabled();
}

/** 데모 DB는 프로세스에 하나만 둔다. 개발 서버가 모듈을 다시 읽어도 같은 DB를 쓰도록 globalThis에 둔다. */
type DemoServer = { local: LocalDb; pool: pg.Pool };
type DemoState = { server: Promise<DemoServer> | null; primaryDownUntil: number };
declare global {
  var __mfgDemoDb: DemoState | undefined;
}
function demoState(): DemoState {
  globalThis.__mfgDemoDb ??= { server: null, primaryDownUntil: 0 };
  return globalThis.__mfgDemoDb;
}

/** 설정한 DB에 닿지 않으면 이 시간 동안 데모 DB를 쓰고, 지나면 다시 설정한 DB에 접속해 본다. */
const RETRY_PRIMARY_MS = 30_000;

/** 지금 어느 DB를 쓰는지. */
export function databaseMode(): DatabaseMode {
  if (resolveConnectionString() === null) return demoDatabaseEnabled() ? "demo" : "none";
  return demoState().primaryDownUntil > Date.now() ? "demo" : "primary";
}

/**
 * 마이그레이션 폴더. 앱 서버(작업 폴더 apps/*)·저장소 루트·이 패키지에서 찾는다.
 * 앱 빌드에서는 next.config.ts의 outputFileTracingIncludes가 이 폴더를 서버 함수에 넣는다.
 */
function findMigrationsFolder(): string {
  const cwd = process.cwd();
  const candidates = [
    process.env.MFG_MIGRATIONS_DIR,
    join(cwd, "../../packages/db/migrations"),
    join(cwd, "packages/db/migrations"),
    join(cwd, "migrations"),
  ];
  const found = candidates.find((dir) => dir && existsSync(join(dir, "meta/_journal.json")));
  if (!found) throw new Error("데모 DB에 적용할 마이그레이션 폴더(packages/db/migrations)를 찾지 못했습니다.");
  return found;
}

/** 데모 DB 풀을 만든다. 처음 부를 때 한 번만 DB를 띄우고, 이후에는 같은 약속(Promise)을 돌려준다. */
function demoPool(): Promise<pg.Pool> {
  const state = demoState();
  // ??=: 비어 있을 때만 대입한다.
  state.server ??= (async () => {
    const { startPgliteServer } = await import("./localServer");
    const local = await startPgliteServer({ migrationsFolder: findMigrationsFolder() });
    console.warn("[db] 데모 DB(서버 안 임시 PGlite, 시드 데이터)를 씁니다. 서버를 다시 켜면 처음 상태로 돌아갑니다.");
    return { local, pool: new pg.Pool({ connectionString: local.url, max: 5 }) };
  })().catch((error: unknown) => {
    // 띄우는 데 실패하면 약속을 비워 다음 요청에서 다시 시도한다.
    state.server = null;
    throw error;
  });
  return state.server.then(({ pool }) => pool);
}

/** 데모 DB를 쓰는 중이면 미리 띄운다(서버를 켤 때 불러, 첫 요청이 PGlite 시작·마이그레이션을 기다리지 않게). */
export async function warmDemoDb(): Promise<void> {
  if (resolveConnectionString() === null && demoDatabaseEnabled()) await demoPool();
}

/** 데모 DB를 끈다(테스트용). */
export async function closeDemoDb() {
  const state = demoState();
  const server = state.server;
  state.server = null;
  state.primaryDownUntil = 0;
  if (!server) return;
  const started = await server.catch(() => null);
  await started?.pool.end();
  await started?.local.stop();
}

/** 접속 단계의 네트워크 오류(DB에 닿지 않음). 쿼리 오류(문법·제약 조건)는 여기에 들지 않는다. */
const UNREACHABLE_CODES = new Set(["ECONNREFUSED", "ENOTFOUND", "EAI_AGAIN", "ETIMEDOUT", "EHOSTUNREACH", "ENETUNREACH", "ECONNRESET"]);
/** 오류 코드나 메시지로 "닿지 않음"인지 판별한다. AggregateError는 안의 오류를 하나씩 본다. */
function isUnreachable(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  if ("code" in error && typeof error.code === "string" && UNREACHABLE_CODES.has(error.code)) return true;
  if (error instanceof AggregateError) return error.errors.some(isUnreachable);
  return /timeout exceeded when trying to connect|connection timeout/i.test(error.message);
}

/** pg-pool의 connect 콜백 모양. */
type ConnectCallback = (err: Error | undefined, client: pg.PoolClient | undefined, done: (release?: Error | boolean) => void) => void;

/**
 * 설정한 DB에 접속하되, 닿지 않으면(또는 연결 문자열이 없으면) 데모 DB의 연결을 빌려준다.
 * Drizzle은 pool.query와 트랜잭션의 pool.connect를 쓰고, pg-pool의 query도 connect를 거치므로 connect만 바꾼다.
 */
class DemoFallbackPool extends pg.Pool {
  // #primary: 클래스 안에서만 보이는 비공개 필드.
  readonly #primary: boolean;

  // 끊긴 DB를 오래 기다리지 않도록 접속 시간 제한을 둔다(Neon이 잠에서 깨는 시간보다 넉넉하게).
  constructor(connectionString: string | null) {
    super(connectionString ? { connectionString, max: 5, connectionTimeoutMillis: 8_000 } : { max: 5 });
    this.#primary = connectionString !== null;
  }

  // 오버로드: 약속을 돌려주는 방식과 콜백 방식을 모두 받는다.
  override connect(): Promise<pg.PoolClient>;
  override connect(callback: ConnectCallback): void;
  override connect(callback?: ConnectCallback): Promise<pg.PoolClient> | void {
    const connecting = this.#connect();
    if (!callback) return connecting;
    connecting.then(
      (client) => callback(undefined, client, (release) => client.release(release)),
      (error: unknown) => callback(error instanceof Error ? error : new Error(String(error)), undefined, () => {}),
    );
  }

  // 설정한 DB를 먼저 시도하고, 닿지 않으면 잠시 데모 DB로 돌린다(그 사이 요청은 바로 데모 DB로 간다).
  async #connect(): Promise<pg.PoolClient> {
    const state = demoState();
    if (this.#primary && state.primaryDownUntil <= Date.now()) {
      try {
        return await super.connect();
      } catch (error) {
        // 접속 불가가 아닌 오류(비밀번호 틀림 등)는 숨기지 않고 던진다.
        if (!isUnreachable(error)) throw error;
        state.primaryDownUntil = Date.now() + RETRY_PRIMARY_MS;
        console.error("[db] 설정한 DB에 접속하지 못해 데모 DB로 바꿉니다.", error);
      }
    }
    return (await demoPool()).connect();
  }
}

/** 앱이 쓰는 DB 핸들. 처음 부를 때 만들고 이후 재사용한다. */
export function getDb(): Db {
  if (cached) return cached.db;
  const connectionString = resolveConnectionString();
  // 데모 DB를 끄면 원래처럼 설정한 DB에만 접속한다.
  if (!demoDatabaseEnabled()) {
    if (!connectionString) throw new Error("데이터베이스 연결 문자열이 없습니다. DATABASE_URL 또는 MFG_DATABASE_URL을 설정하세요.");
    const pool = new pg.Pool({ connectionString, max: 5 });
    cached = { pool, db: drizzle(pool, { schema }) };
    return cached.db;
  }
  const pool = new DemoFallbackPool(connectionString);
  cached = { pool, db: drizzle(pool, { schema }) };
  return cached.db;
}

/** 테스트에서 연결을 바꿀 때 쓴다. */
export function createDb(connectionString: string): { db: NodePgDatabase<typeof schema>; close: () => Promise<void> } {
  const pool = new pg.Pool({ connectionString, max: 2 });
  return { db: drizzle(pool, { schema }), close: () => pool.end() };
}
