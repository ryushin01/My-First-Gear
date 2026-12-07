// Auth.js 어댑터 연결.
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { pgTable, text, timestamp } from "drizzle-orm/pg-core";
import type { Db } from "./client";
import { authAccounts, authSessions, authVerificationTokens } from "./schema";
/**
 * Auth.js 어댑터가 보는 회원 테이블. 실제 테이블은 schema.ts의 users 하나이고, 여기서는 어댑터가 정한 모양
 * (문자열 id, name, email, emailVerified, image)으로 같은 행을 비춘다. id는 users.auth_id 열이다.
 * drizzle-kit은 schema.ts만 읽으므로 이 정의로 마이그레이션이 생기지 않는다(같은 테이블을 두 번 만들지 않음).
 */

export const authUsersView = pgTable("users", {
  id: text("auth_id").primaryKey(),
  name: text("name"),
  email: text("email"),
  emailVerified: timestamp("email_verified", { withTimezone: true, mode: "date" }),
  image: text("image"),
});
/** 기존 users 테이블과 Auth.js 테이블(auth_accounts·auth_sessions·auth_verification_tokens)을 쓰는 Drizzle 어댑터 */

export function createAuthAdapter(db: Db): ReturnType<typeof DrizzleAdapter> {
  return DrizzleAdapter(db, {
    usersTable: authUsersView,
    accountsTable: authAccounts,
    sessionsTable: authSessions,
    verificationTokensTable: authVerificationTokens,
  });
}
