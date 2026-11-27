import { eq } from "drizzle-orm";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DEMO_MEMBER } from "./seed";
import { users } from "./schema";

// 연결 문자열·데모 설정은 모듈을 처음 읽을 때가 아니라 부를 때 읽지만, 연결 풀은 모듈에 기억하므로 경우마다 새로 읽는다.
async function loadClient() {
  vi.resetModules();
  return import("./client");
}

const saved = { ...process.env };

beforeEach(() => {
  delete process.env.MFG_DATABASE_URL;
  delete process.env.DATABASE_URL;
  delete process.env.MFG_DEMO_DB;
  delete process.env.NEXT_PHASE;
});

afterEach(async () => {
  process.env = { ...saved };
  const { closeDemoDb } = await import("./client");
  await closeDemoDb();
});

describe("데모 DB(.env 없음, DB 끊김)", () => {
  it(".env가 없으면 시드 데이터가 든 데모 DB로 회원·주문 기능이 된다", async () => {
    const client = await loadClient();
    expect(client.hasDatabase()).toBe(true);
    expect(client.databaseMode()).toBe("demo");
    const db = client.getDb();
    const [member] = await db.select({ name: users.name }).from(users).where(eq(users.email, DEMO_MEMBER.email));
    expect(member?.name).toBe(DEMO_MEMBER.name);
    // 트랜잭션도 같은 데모 DB에서 돈다
    const count = await db.transaction(async (tx) => (await tx.select().from(users)).length);
    expect(count).toBeGreaterThanOrEqual(3);
  }, 60_000);

  it("연결 문자열이 있어도 DB에 닿지 않으면 데모 DB로 바꾸고 그 사실을 알린다", async () => {
    process.env.MFG_DATABASE_URL = "postgres://postgres@127.0.0.1:1/postgres";
    const client = await loadClient();
    expect(client.databaseMode()).toBe("primary");
    const rows = await client.getDb().select({ email: users.email }).from(users).where(eq(users.email, DEMO_MEMBER.email));
    expect(rows).toHaveLength(1);
    expect(client.databaseMode()).toBe("demo");
  }, 60_000);

  it("MFG_DEMO_DB=off면 데모 DB 없이 원래처럼 동작한다(연결 문자열이 없으면 DB 없음, 끊기면 오류)", async () => {
    process.env.MFG_DEMO_DB = "off";
    let client = await loadClient();
    expect(client.hasDatabase()).toBe(false);
    expect(client.databaseMode()).toBe("none");
    expect(() => client.getDb()).toThrow(/연결 문자열이 없습니다/);

    process.env.MFG_DATABASE_URL = "postgres://postgres@127.0.0.1:1/postgres";
    client = await loadClient();
    await expect(client.getDb().select().from(users)).rejects.toThrow();
    expect(client.databaseMode()).toBe("primary");
  }, 60_000);

  it("빌드 중에는 데모 DB를 띄우지 않는다(정적 화면은 코드의 기본 카탈로그로 만든다)", async () => {
    process.env.NEXT_PHASE = "phase-production-build";
    const client = await loadClient();
    expect(client.hasDatabase()).toBe(false);
  });
});
