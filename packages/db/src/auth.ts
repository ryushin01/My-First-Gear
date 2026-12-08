// 회원 가입·로그인·비밀번호 해시. 비밀번호는 scrypt로 해시해 저장하고 원문은 남기지 않는다.
import { count, desc, eq } from "drizzle-orm";
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import type { Db } from "./client";
import { orders, users } from "./schema";

/** 테이블에서 읽은 행 타입을 스키마에서 뽑는다. */
type User = typeof users.$inferSelect;
/** 바깥에 내보내도 되는 필드만 고른 타입(비밀번호 해시는 뺀다). */
export type PublicUser = Pick<User, "id" | "email" | "name">;

/** 가입·로그인 실패를 화면에 보여 줄 문구와 함께 알리는 오류. */
export class AuthError extends Error {}

/** 해시 길이(바이트). */
const KEY_LENGTH = 32;

/**
 * scrypt를 비동기로 돌린다. 동기 버전(scryptSync)은 해시하는 동안 이벤트 루프를 막아,
 * 한 인스턴스가 여러 요청을 함께 처리할 때 다른 요청까지 멈춘다.
 */
function scryptAsync(password: string, salt: string, length: number): Promise<Buffer> {
  return new Promise((resolve, reject) => scrypt(password, salt, length, (error, key) => (error ? reject(error) : resolve(key))));
}

/** 저장 형식은 "scrypt$소금$해시"다. 소금(salt)은 같은 비밀번호도 서로 다른 해시가 되게 하는 무작위 값이다. */
export async function hashPassword(password: string, salt = randomBytes(16).toString("base64url")): Promise<string> {
  return `scrypt$${salt}$${(await scryptAsync(password, salt, KEY_LENGTH)).toString("base64url")}`;
}

/** 저장된 해시와 비교한다. 형식이 틀리면 바로 false. */
export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [scheme, salt, hash] = stored.split("$");
  if (scheme !== "scrypt" || !salt || !hash) return false;
  const expected = Buffer.from(hash, "base64url");
  const actual = await scryptAsync(password, salt, expected.length);
  // timingSafeEqual: 비교 시간이 일치한 글자 수에 따라 달라지지 않게 하는 비교(시간차 공격 방지).
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

/** 없는 이메일에도 같은 비용을 들이려고 검사하는 가짜 해시. 어떤 비밀번호와도 맞지 않는다. */
const ABSENT_USER_HASH = `scrypt$absent-user-salt$${"A".repeat(43)}`;

/** 행에서 공개해도 되는 필드만 남긴다. */
const toPublic = (u: User): PublicUser => ({ id: u.id, email: u.email, name: u.name });

/** 가입: 이메일은 앞뒤 공백을 지우고 소문자로 맞춘 뒤 중복을 검사한다. */
export async function createUser(db: Db, input: { email: string; name: string; password: string }): Promise<PublicUser> {
  const email = input.email.trim().toLowerCase();
  const exists = await db.query.users.findFirst({ where: eq(users.email, email) });
  if (exists) throw new AuthError("이미 가입한 이메일입니다.");
  const [user] = await db
    .insert(users)
    .values({ email, name: input.name.trim(), passwordHash: await hashPassword(input.password) })
    .returning();
  return toPublic(user);
}

export async function authenticate(db: Db, email: string, password: string): Promise<PublicUser | null> {
  // 로그인 확인: 이메일 대소문자·공백을 맞춰 찾는다.
  // 없는 이메일도 해시를 한 번 검사해, 응답 시간으로 가입 여부가 드러나지 않게 한다.
  const user = await db.query.users.findFirst({ where: eq(users.email, email.trim().toLowerCase()) });
  const ok = await verifyPassword(password, user?.passwordHash ?? ABSENT_USER_HASH);
  return user && ok ? toPublic(user) : null;
}

/** id로 회원 한 명(공개 필드만). */
export async function getUser(db: Db, id: number): Promise<PublicUser | null> {
  const user = await db.query.users.findFirst({ where: eq(users.id, id) });
  return user ? toPublic(user) : null;
}

/** 어드민 회원 목록: 회원마다 주문 수를 센다(leftJoin이라 주문 없는 회원도 나온다). */
export async function listMembers(db: Db) {
  return db
    .select({ id: users.id, email: users.email, name: users.name, createdAt: users.createdAt, orderCount: count(orders.id) })
    .from(users)
    .leftJoin(orders, eq(orders.userId, users.id))
    .groupBy(users.id)
    .orderBy(desc(users.createdAt));
}
