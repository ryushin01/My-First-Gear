// 정적 데모 빌드(MFG_STATIC_DEMO=1)에서 client.ts 대신 쓰는 브라우저 DB.
// 브라우저 PGlite(IndexedDB)에 운영과 같은 마이그레이션(시드 포함)을 적용해, 서버 없이 같은 질의 함수를 돌린다.
// 빌드 중(Node)에는 DB가 없는 것으로 보고 정적 화면을 코드의 기본 카탈로그로 만든다.
// 브라우저에서 도는 Postgres(PGlite)와 그 타입
import { PGlite, type QueryOptions, type Results, type Transaction } from "@electric-sql/pglite";
// PGlite를 Drizzle ORM에 연결하는 어댑터
import { drizzle } from "drizzle-orm/pglite";
// 운영 client.ts와 같은 타입을 쓰려고 가져온다.
import type { DatabaseMode, Db } from "./client";
// 처음 만든 DB에 넣을 데모 주문·상담 시드
import { seedDemoOrders } from "./demoOrders";
// 테이블 정의 전체
import * as schema from "./schema";

// 운영 client.ts와 같은 이름·타입을 내보내 호출하는 쪽이 바꿔 끼운 줄 모르게 한다.
export type { DatabaseMode, Db } from "./client";

/** 세대 번호를 적어 두는 localStorage 키 */
const GENERATION_KEY = "mfg-demo-generation";

/** 세대 번호로 IndexedDB 이름을 만든다. 0세대는 예전 이름을 그대로 쓴다. */
export function demoDataDir(generation: number): string {
  return generation === 0 ? "idb://mfg-demo" : `idb://mfg-demo-${generation}`;
}

/** 저장소 세대를 한 칸 올려 저장하고 새 세대 번호를 돌려준다(깨진 저장소를 버리고 새 이름으로 열 때 쓴다). */
export function nextGeneration(store: { getItem(key: string): string | null; setItem(key: string, value: string): void }): number {
  const next = (Number(store.getItem(GENERATION_KEY)) || 0) + 1;
  store.setItem(GENERATION_KEY, String(next));
  return next;
}

/** 지금 세대 번호(저장된 값이 없거나 깨졌으면 0) */
function currentGeneration(): number {
  return Number(globalThis.localStorage?.getItem(GENERATION_KEY)) || 0;
}
/** 데모 주문·상담 시드를 이미 넣었는지 적어 두는 표시(마이그레이션 기록 표에 같이 남긴다). */
const DEMO_ORDERS_TAG = "browser-demo-orders";

/** 마이그레이션 기록(_journal.json)의 한 항목 */
type JournalEntry = { tag: string };

/** 값이 마이그레이션 기록 모양인지 확인하는 타입 가드(as 단언 대신 쓴다). */
function isJournal(value: unknown): value is { entries: JournalEntry[] } {
  return typeof value === "object" && value !== null && "entries" in value && Array.isArray(value.entries);
}

/** 기록 순서대로 마이그레이션 SQL을 읽는다. */
async function loadMigrations(): Promise<{ tag: string; sql: string }[]> {
  // 기록 파일을 동적으로 가져와 데모 번들에서만 SQL이 함께 들어가게 한다.
  const journal: unknown = (await import("../migrations/meta/_journal.json")).default;
  // 모양이 다르면 일부러 실패한다.
  if (!isJournal(journal)) throw new Error("마이그레이션 목록을 읽지 못했습니다.");
  // 파일을 동시에 읽는다.
  return Promise.all(
    journal.entries.map(async ({ tag }) => {
      // 태그 이름이 같은 .sql 파일을 문자열로 읽는다(번들러가 문자열로 바꿔 줌).
      const sql: unknown = (await import(`../migrations/${tag}.sql`)).default;
      // 문자열이 아니면 일부러 실패한다.
      if (typeof sql !== "string") throw new Error(`마이그레이션 ${tag}를 읽지 못했습니다.`);
      return { tag, sql };
    }),
  );
}

/**
 * 처음 쓸 때 마이그레이션(시드 포함)을 적용하고, 그 전에는 앱 질의를 기다리게 하는 브라우저 PGlite.
 * PGlite가 시작하면서 스스로 부르는 질의(_initArrayTypes, 버전 0.5.16)는 기다리지 않게 한다(기다리면 시작이 멈춘다).
 */
class DemoPGlite extends PGlite {
  // 마이그레이션이 끝나면 풀리는 약속
  readonly #migrated: Promise<void>;
  // 저장소를 여는 데 실패했는지(실패하면 이 연결은 버리고 새 세대로 연다)
  #failed = false;
  // 시작 중 내부 질의가 몇 개 도는지 센다. 0이 아니면 마이그레이션을 기다리지 않는다.
  #internal = 0;

  constructor(dataDir: string) {
    // 쓰기마다 IndexedDB에 바로 남긴다(relaxedDurability를 쓰면 로그인 직후 화면을 새로 열 때 세션이 사라질 수 있다).
    super(dataDir);
    // 마이그레이션을 바로 시작하고 약속을 보관한다.
    this.#migrated = this.#migrate();
  }

  /** 저장소를 여는 데 실패했는지 */
  get failed(): boolean {
    return this.#failed;
  }

  async #migrate() {
    try {
      await this.#applyMigrations();
    } catch (error) {
      // 저장소가 깨졌으면 표시해 두어, 다음 요청부터 새 세대 저장소로 바꾼다.
      this.#failed = true;
      throw error;
    }
  }

  async #applyMigrations() {
    // 어디까지 적용했는지 적을 기록 표를 만든다.
    await super.exec("create table if not exists demo_migrations (tag text primary key)");
    // 이미 적용한 마이그레이션 태그를 읽는다.
    const applied = new Set((await super.query<{ tag: string }>("select tag from demo_migrations")).rows.map((row) => row.tag));
    // 아직 안 한 마이그레이션만 차례로 적용한다.
    for (const { tag, sql } of await loadMigrations()) {
      if (applied.has(tag)) continue;
      // 마이그레이션 SQL과 기록을 한 트랜잭션으로 묶어 중간에 멈춰도 반쪽만 적용되지 않게 한다.
      await super.exec(`begin;\n${sql}\n;insert into demo_migrations (tag) values ('${tag.replace(/'/g, "''")}');\ncommit;`);
    }
    // 처음 만든 DB에는 어드민에서 처리해 볼 주문·상담을 넣는다(쇼핑몰과 DB를 나누지 않으므로).
    if (!applied.has(DEMO_ORDERS_TAG)) {
      // 시드 중 내보내는 질의는 마이그레이션을 기다리지 않게 표시한다(안 그러면 서로 기다려 멈춤).
      this.#internal++;
      try {
        await seedDemoOrders(drizzle({ client: this, schema }));
        await super.query("insert into demo_migrations (tag) values ($1)", [DEMO_ORDERS_TAG]);
      } finally {
        this.#internal--;
      }
    }
  }

  // PGlite가 시작하며 부르는 배열 타입 초기화는 기다리지 않게 감싼다.
  override async _initArrayTypes(options?: { force?: boolean }): Promise<void> {
    this.#internal++;
    try {
      await super._initArrayTypes(options);
    } finally {
      this.#internal--;
    }
  }

  // 앱의 질의는 마이그레이션이 끝난 뒤에 실행한다.
  override async query<T>(query: string, params?: unknown[], options?: QueryOptions): Promise<Results<T>> {
    if (this.#internal === 0) await this.#migrated;
    return super.query<T>(query, params, options);
  }

  // exec(여러 문장 실행)도 같다.
  override async exec(query: string, options?: QueryOptions): Promise<Array<Results>> {
    if (this.#internal === 0) await this.#migrated;
    return super.exec(query, options);
  }

  // 트랜잭션도 같다.
  override async transaction<T>(callback: (tx: Transaction) => Promise<T>): Promise<T> {
    if (this.#internal === 0) await this.#migrated;
    // 트랜잭션은 끝난 뒤 IndexedDB에 저장되지 않아(PGlite 0.5.16) 바로 남긴다. 안 하면 주문 직후 화면을 새로 열 때 주문이 사라진다.
    const result = await super.transaction(callback);
    await this.syncToFs();
    return result;
  }
}

/** 한 번 만든 DB 연결을 다시 쓴다. */
let cached: Db | null = null;
/** 위 연결을 만든 PGlite(깨졌는지 확인하려고 따로 든다) */
let cachedClient: DemoPGlite | null = null;

/** 운영 client.ts와 모양을 맞추려는 자리. 브라우저 데모에는 연결 문자열이 없다. */
export function resolveConnectionString(): string | null {
  return null;
}

/** 브라우저에서만 DB가 있다(빌드 중 정적 화면은 기본 카탈로그로 만든다). */
export function demoDatabaseEnabled(): boolean {
  return typeof window !== "undefined";
}

/** 운영 코드가 부르는 이름. 데모에서는 브라우저 여부와 같다. */
export function hasDatabase(): boolean {
  return demoDatabaseEnabled();
}

/** DB 모드: 브라우저면 "demo", 빌드 중이면 "none" */
export function databaseMode(): DatabaseMode {
  return hasDatabase() ? "demo" : "none";
}

/** 데모 DB는 질의할 때 알아서 준비되므로 미리 데우기는 하는 일이 없다. */
export async function warmDemoDb(): Promise<void> {}

/** 브라우저에서 처음 부를 때 DB 연결을 만들고 이후에는 같은 것을 돌려준다. */
export function getDb(): Db {
  if (!hasDatabase()) throw new Error("브라우저 데모 DB는 브라우저에서만 쓸 수 있습니다.");
  // 저장소가 깨졌으면 연결을 버리고 새 세대 이름으로 연다(예전 저장소는 건드리지 않고 남겨 둔다).
  if (cachedClient?.failed && globalThis.localStorage) {
    void cachedClient.close().catch(() => undefined);
    nextGeneration(globalThis.localStorage);
    cached = null;
    cachedClient = null;
  }
  if (!cached) {
    cachedClient = new DemoPGlite(demoDataDir(currentGeneration()));
    cached = drizzle({ client: cachedClient, schema });
  }
  return cached;
}

/** 연결 문자열로 따로 DB를 만드는 기능(스크립트용)은 정적 데모에서는 쓸 수 없다. */
export function createDb(): { db: Db; close: () => Promise<void> } {
  throw new Error("정적 데모 빌드에서는 연결 문자열로 DB를 만들 수 없습니다.");
}
