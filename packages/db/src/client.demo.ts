// 정적 데모 빌드(MFG_STATIC_DEMO=1)에서 client.ts 대신 쓰는 브라우저 DB.
// 브라우저 PGlite(IndexedDB)에 운영과 같은 마이그레이션(시드 포함)을 적용해, 서버 없이 같은 질의 함수를 돌린다.
// 빌드 중(Node)에는 DB가 없는 것으로 보고 정적 화면을 코드의 기본 카탈로그로 만든다.
import { PGlite, type QueryOptions, type Results, type Transaction } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import type { DatabaseMode, Db } from "./client";
import { seedDemoOrders } from "./demoOrders";
import * as schema from "./schema";

export type { DatabaseMode, Db } from "./client";

const DATA_DIR = "idb://mfg-demo";
const DEMO_ORDERS_TAG = "browser-demo-orders";

type JournalEntry = { tag: string };

function isJournal(value: unknown): value is { entries: JournalEntry[] } {
  return typeof value === "object" && value !== null && "entries" in value && Array.isArray(value.entries);
}

async function loadMigrations(): Promise<{ tag: string; sql: string }[]> {
  const journal: unknown = (await import("../migrations/meta/_journal.json")).default;
  if (!isJournal(journal)) throw new Error("마이그레이션 목록을 읽지 못했습니다.");
  return Promise.all(
    journal.entries.map(async ({ tag }) => {
      const sql: unknown = (await import(`../migrations/${tag}.sql`)).default;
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
  readonly #migrated: Promise<void>;
  #internal = 0;

  constructor() {
    // 쓰기마다 IndexedDB에 바로 남긴다(relaxedDurability를 쓰면 로그인 직후 화면을 새로 열 때 세션이 사라질 수 있다).
    super(DATA_DIR);
    this.#migrated = this.#migrate();
  }

  async #migrate() {
    await super.exec("create table if not exists demo_migrations (tag text primary key)");
    const applied = new Set((await super.query<{ tag: string }>("select tag from demo_migrations")).rows.map((row) => row.tag));
    for (const { tag, sql } of await loadMigrations()) {
      if (applied.has(tag)) continue;
      await super.exec(`begin;\n${sql}\n;insert into demo_migrations (tag) values ('${tag.replace(/'/g, "''")}');\ncommit;`);
    }
    // 처음 만든 DB에는 어드민에서 처리해 볼 주문·상담을 넣는다(쇼핑몰과 DB를 나누지 않으므로).
    if (!applied.has(DEMO_ORDERS_TAG)) {
      this.#internal++;
      try {
        await seedDemoOrders(drizzle({ client: this, schema }));
        await super.query("insert into demo_migrations (tag) values ($1)", [DEMO_ORDERS_TAG]);
      } finally {
        this.#internal--;
      }
    }
  }

  override async _initArrayTypes(options?: { force?: boolean }): Promise<void> {
    this.#internal++;
    try {
      await super._initArrayTypes(options);
    } finally {
      this.#internal--;
    }
  }

  override async query<T>(query: string, params?: unknown[], options?: QueryOptions): Promise<Results<T>> {
    if (this.#internal === 0) await this.#migrated;
    return super.query<T>(query, params, options);
  }

  override async exec(query: string, options?: QueryOptions): Promise<Array<Results>> {
    if (this.#internal === 0) await this.#migrated;
    return super.exec(query, options);
  }

  override async transaction<T>(callback: (tx: Transaction) => Promise<T>): Promise<T> {
    if (this.#internal === 0) await this.#migrated;
    const result = await super.transaction(callback);
    // 트랜잭션은 끝난 뒤 IndexedDB에 저장되지 않아(PGlite 0.5.16) 바로 남긴다. 안 하면 주문 직후 화면을 새로 열 때 주문이 사라진다.
    await this.syncToFs();
    return result;
  }
}

let cached: Db | null = null;

export function resolveConnectionString(): string | null {
  return null;
}

/** 브라우저에서만 DB가 있다(빌드 중 정적 화면은 기본 카탈로그로 만든다). */
export function demoDatabaseEnabled(): boolean {
  return typeof window !== "undefined";
}

export function hasDatabase(): boolean {
  return demoDatabaseEnabled();
}

export function databaseMode(): DatabaseMode {
  return hasDatabase() ? "demo" : "none";
}

export async function warmDemoDb(): Promise<void> {}

export function getDb(): Db {
  if (!hasDatabase()) throw new Error("브라우저 데모 DB는 브라우저에서만 쓸 수 있습니다.");
  cached ??= drizzle({ client: new DemoPGlite(), schema });
  return cached;
}

export function createDb(): { db: Db; close: () => Promise<void> } {
  throw new Error("정적 데모 빌드에서는 연결 문자열로 DB를 만들 수 없습니다.");
}
