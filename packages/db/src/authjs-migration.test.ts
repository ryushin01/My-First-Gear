// Auth.js 전환 마이그레이션(1.9.0) 시험: 1.8.x 모양의 DB에 기존 회원이 있어도 지우지 않고 옮겨지는지 본다.
// 메모리에서 도는 Postgres(PGlite)
import { PGlite } from "@electric-sql/pglite";
// Auth.js의 Drizzle 어댑터. 실제 어댑터가 회원을 찾는지 확인하려고 쓴다.
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
// 마이그레이션 실행기
import { migrate } from "drizzle-orm/pglite/migrator";
// 임시 폴더를 만들고 복사·삭제하는 파일 함수
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, describe, expect, it } from "vitest";
// 운영 코드의 비밀번호 해시·검증 함수
import { hashPassword, verifyPassword } from "./auth";
// Auth.js가 보는 회원 뷰
import { authUsersView } from "./authAdapter";
import * as schema from "./schema";

/** 마이그레이션 폴더 경로 */
const MIGRATIONS = fileURLToPath(new URL("../migrations", import.meta.url));
/** Auth.js 전환 마이그레이션의 이름표(태그) */
const AUTHJS_TAG = "20261127044105_authjs";

/** Auth.js 전환 직전(1.8.x)까지의 마이그레이션만 담은 임시 폴더 */
function migrationsBeforeAuthjs(): string {
  // 폴더를 통째로 복사해 원본을 건드리지 않는다.
  const dir = mkdtempSync(join(tmpdir(), "mfg-migrations-"));
  cpSync(MIGRATIONS, dir, { recursive: true });
  const journalPath = join(dir, "meta", "_journal.json");
  const journal: { entries: { tag: string }[] } = JSON.parse(readFileSync(journalPath, "utf8"));
  // 기록(_journal.json)에서 전환 마이그레이션 항목과
  journal.entries = journal.entries.filter((entry) => entry.tag !== AUTHJS_TAG);
  writeFileSync(journalPath, JSON.stringify(journal));
  // 그 SQL 파일을 빼서, 전환 전 상태까지만 적용되게 한다.
  rmSync(join(dir, `${AUTHJS_TAG}.sql`));
  return dir;
}

/** 시험용 메모리 DB 하나를 만든다. */
const client = new PGlite();
const db = drizzle(client, { schema });
/** 전환 전 마이그레이션 폴더 */
const before = migrationsBeforeAuthjs();

// 시험이 끝나면 DB 연결을 닫고 임시 폴더를 지운다.
afterAll(async () => {
  await client.close();
  rmSync(before, { recursive: true, force: true });
});

// Auth.js 전환 마이그레이션
describe("Auth.js 전환 마이그레이션", () => {
  // 기존 회원을 지우지 않고 Auth.js 회원 id를 채워, 같은 비밀번호로 로그인하고 어댑터로도 찾는다.
  it("기존 회원을 지우지 않고 Auth.js 회원 id를 채워, 같은 비밀번호로 로그인하고 어댑터로도 찾는다", async () => {
    // 먼저 1.8.x 상태까지만 적용한다.
    // 1.8.x 모양의 테이블에 기존 회원을 넣는다(auth_id 열이 아직 없음).
    await migrate(db, { migrationsFolder: before });
    const hash = await hashPassword("old-member-1");
    await client.query("insert into users (email, name, password_hash) values ($1, $2, $3)", ["old@example.com", "예전회원", hash]);

    // 이제 전환 마이그레이션을 포함해 전부 적용한다.
    await migrate(db, { migrationsFolder: MIGRATIONS });

    // 시드 회원 3명 + 방금 넣은 회원. 모두 서로 다른 auth_id를 받는다.
    const members = await db.select().from(schema.users);
    expect(members).toHaveLength(4);
    expect(new Set(members.map((m) => m.authId)).size).toBe(4);
    const old = members.find((m) => m.email === "old@example.com");
    // 기존 회원의 비밀번호 해시가 그대로여서
    expect(old?.passwordHash).toBe(hash);
    // 예전 비밀번호로 여전히 로그인할 수 있다.
    expect(await verifyPassword("old-member-1", old?.passwordHash ?? "")).toBe(true);

    // Auth.js 어댑터를 운영과 같은 표로 만들어
    const adapter = DrizzleAdapter(db, {
      usersTable: authUsersView,
      accountsTable: schema.authAccounts,
      sessionsTable: schema.authSessions,
      verificationTokensTable: schema.authVerificationTokens,
    });
    // 이메일로 회원을 찾으면 Auth.js 회원 id(authId)로 나온다.
    const found = await adapter.getUserByEmail?.("old@example.com");
    expect(found).toMatchObject({ id: old?.authId, name: "예전회원", email: "old@example.com" });
    // 세션은 auth_id를 가리키고, 회원을 지우면 함께 지워진다.

    await db.insert(schema.authSessions).values({ sessionToken: "t1", userId: old?.authId ?? "", expires: new Date(Date.now() + 60_000) });
    await db.delete(schema.users).where(eq(schema.users.email, "old@example.com"));
    expect(await db.select().from(schema.authSessions)).toHaveLength(0);
    // 마이그레이션이 느릴 수 있어 시간 제한을 60초로 늘린다.
  }, 60_000);
});
