// 데모 DB 시험: 연결 문자열이 없거나 DB가 끊겼을 때 서버 안 임시 데모 DB(PGlite, 시드)로 바뀌는지, MFG_DEMO_DB=off와 빌드 중에는 꺼지는지 본다.
// 회원을 찾는 조건 함수
import { eq } from "drizzle-orm";
// vitest 시험 도구와 모듈·환경 변수를 되돌리는 도구(vi)
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
// 시드 데모 회원 정보
import { DEMO_MEMBER } from "./seed";
// 회원 표
import { users } from "./schema";
/** 연결 문자열·데모 설정은 모듈을 처음 읽을 때가 아니라 부를 때 읽지만, 연결 풀은 모듈에 기억하므로 경우마다 새로 읽는다. */

async function loadClient() {
  // 기억해 둔 모듈을 비워 client를 처음부터 다시 읽는다.
  vi.resetModules();
  return import("./client");
}

/** 시험 전에 환경 변수를 복사해 두었다가 끝나면 되돌린다. */
const saved = { ...process.env };

// 시험마다 DB 설정(연결 문자열, 데모 끄기, 빌드 단계 표시)을 모두 없애 깨끗한 상태에서 시작한다.
beforeEach(() => {
  delete process.env.MFG_DATABASE_URL;
  delete process.env.DATABASE_URL;
  delete process.env.MFG_DEMO_DB;
  delete process.env.NEXT_PHASE;
});

// 환경 변수를 원래대로 되돌리고
afterEach(async () => {
  process.env = { ...saved };
  // 시험 중 띄운 데모 DB를 닫아 다음 시험에 영향을 주지 않게 한다.
  const { closeDemoDb } = await import("./client");
  await closeDemoDb();
});

// 데모 DB(.env 없음, DB 끊김)
describe("데모 DB(.env 없음, DB 끊김)", () => {
  // .env가 없으면 시드 데이터가 든 데모 DB로 회원·주문 기능이 된다.
  it(".env가 없으면 시드 데이터가 든 데모 DB로 회원·주문 기능이 된다", async () => {
    const client = await loadClient();
    // DB가 있는 것으로 보이고
    expect(client.hasDatabase()).toBe(true);
    // 모드는 "demo"이다.
    expect(client.databaseMode()).toBe("demo");
    const db = client.getDb();
    // 시드 데모 회원을 이메일로 찾을 수 있다.
    const [member] = await db.select({ name: users.name }).from(users).where(eq(users.email, DEMO_MEMBER.email));
    expect(member?.name).toBe(DEMO_MEMBER.name);
    // 트랜잭션도 같은 데모 DB에서 돈다.
    const count = await db.transaction(async (tx) => (await tx.select().from(users)).length);
    // 시드 회원이 3명 이상 있다.
    expect(count).toBeGreaterThanOrEqual(3);
    // 데모 DB를 띄우는 데 시간이 걸려 60초까지 기다린다.
  }, 60_000);

  // 연결 문자열이 있어도 DB에 닿지 않으면 데모 DB로 바꾸고 그 사실을 알린다.
  it("연결 문자열이 있어도 DB에 닿지 않으면 데모 DB로 바꾸고 그 사실을 알린다", async () => {
    // 아무도 듣지 않는 포트(1)를 가리키는 연결 문자열을 둔다.
    process.env.MFG_DATABASE_URL = "postgres://postgres@127.0.0.1:1/postgres";
    const client = await loadClient();
    // 처음에는 원래 DB(primary)를 쓰는 것으로 보이지만
    expect(client.databaseMode()).toBe("primary");
    const rows = await client.getDb().select({ email: users.email }).from(users).where(eq(users.email, DEMO_MEMBER.email));
    // 질의가 실패하면 데모 DB로 바꿔 같은 질의가 성공하고
    expect(rows).toHaveLength(1);
    // 모드가 "demo"로 바뀌어 화면이 데모 안내를 보여 줄 수 있다.
    expect(client.databaseMode()).toBe("demo");
  }, 60_000);

  // MFG_DEMO_DB=off면 데모 DB 없이 원래처럼 동작한다(연결 문자열이 없으면 DB 없음, 끊기면 오류).
  it("MFG_DEMO_DB=off면 데모 DB 없이 원래처럼 동작한다(연결 문자열이 없으면 DB 없음, 끊기면 오류)", async () => {
    // 데모 DB를 끈다.
    process.env.MFG_DEMO_DB = "off";
    let client = await loadClient();
    // 연결 문자열이 없으면 DB가 없고
    expect(client.hasDatabase()).toBe(false);
    expect(client.databaseMode()).toBe("none");
    // DB를 요청하면 "연결 문자열이 없습니다" 오류가 난다.
    expect(() => client.getDb()).toThrow(/연결 문자열이 없습니다/);

    // 닿지 않는 DB를 가리키게 하면
    process.env.MFG_DATABASE_URL = "postgres://postgres@127.0.0.1:1/postgres";
    client = await loadClient();
    // 데모 DB로 넘어가지 않고 오류가 그대로 난다.
    await expect(client.getDb().select().from(users)).rejects.toThrow();
    expect(client.databaseMode()).toBe("primary");
  }, 60_000);

  // 빌드 중에는 데모 DB를 띄우지 않는다(정적 화면은 코드의 기본 카탈로그로 만든다).
  it("빌드 중에는 데모 DB를 띄우지 않는다(정적 화면은 코드의 기본 카탈로그로 만든다)", async () => {
    // Next.js가 빌드 중에 넣는 값
    process.env.NEXT_PHASE = "phase-production-build";
    const client = await loadClient();
    // DB가 없는 것으로 본다.
    expect(client.hasDatabase()).toBe(false);
  });
});
