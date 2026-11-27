import { PGlite } from "@electric-sql/pglite";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "./auth";
import { authUsersView } from "./authAdapter";
import * as schema from "./schema";

const MIGRATIONS = fileURLToPath(new URL("../migrations", import.meta.url));
const AUTHJS_TAG = "20261127044105_authjs";

/** Auth.js 전환 직전(1.8.x)까지의 마이그레이션만 담은 임시 폴더 */
function migrationsBeforeAuthjs(): string {
  const dir = mkdtempSync(join(tmpdir(), "mfg-migrations-"));
  cpSync(MIGRATIONS, dir, { recursive: true });
  const journalPath = join(dir, "meta", "_journal.json");
  const journal: { entries: { tag: string }[] } = JSON.parse(readFileSync(journalPath, "utf8"));
  journal.entries = journal.entries.filter((entry) => entry.tag !== AUTHJS_TAG);
  writeFileSync(journalPath, JSON.stringify(journal));
  rmSync(join(dir, `${AUTHJS_TAG}.sql`));
  return dir;
}

const client = new PGlite();
const db = drizzle(client, { schema });
const before = migrationsBeforeAuthjs();

afterAll(async () => {
  await client.close();
  rmSync(before, { recursive: true, force: true });
});

describe("Auth.js 전환 마이그레이션", () => {
  it("기존 회원을 지우지 않고 Auth.js 회원 id를 채워, 같은 비밀번호로 로그인하고 어댑터로도 찾는다", async () => {
    await migrate(db, { migrationsFolder: before });
    // 1.8.x 모양의 테이블에 기존 회원을 넣는다(auth_id 열이 아직 없음).
    const hash = await hashPassword("old-member-1");
    await client.query("insert into users (email, name, password_hash) values ($1, $2, $3)", ["old@example.com", "예전회원", hash]);

    await migrate(db, { migrationsFolder: MIGRATIONS });

    const members = await db.select().from(schema.users);
    // 시드 회원 3명 + 방금 넣은 회원. 모두 서로 다른 auth_id를 받는다.
    expect(members).toHaveLength(4);
    expect(new Set(members.map((m) => m.authId)).size).toBe(4);
    const old = members.find((m) => m.email === "old@example.com");
    expect(old?.passwordHash).toBe(hash);
    expect(await verifyPassword("old-member-1", old?.passwordHash ?? "")).toBe(true);

    const adapter = DrizzleAdapter(db, {
      usersTable: authUsersView,
      accountsTable: schema.authAccounts,
      sessionsTable: schema.authSessions,
      verificationTokensTable: schema.authVerificationTokens,
    });
    const found = await adapter.getUserByEmail?.("old@example.com");
    expect(found).toMatchObject({ id: old?.authId, name: "예전회원", email: "old@example.com" });

    // 세션은 auth_id를 가리키고, 회원을 지우면 함께 지워진다.
    await db.insert(schema.authSessions).values({ sessionToken: "t1", userId: old?.authId ?? "", expires: new Date(Date.now() + 60_000) });
    await db.delete(schema.users).where(eq(schema.users.email, "old@example.com"));
    expect(await db.select().from(schema.authSessions)).toHaveLength(0);
  }, 60_000);
});
