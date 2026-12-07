// 회원 기능의 DB 질의: 로그인 세션, 시도 제한(무차별 대입 방지), 장바구니·견적 동기화, 재입고 알림.
import { and, count, eq, gt, lt, sql } from "drizzle-orm";
import { createHash, randomBytes } from "node:crypto";
import type { Db } from "./client";
import type { PublicUser } from "./auth";
import { authSessions, loginAttempts, memberStates, restockRequests, sessions, users, type StoredBuild, type StoredCartLine } from "./schema";

/**
 * 세션 (Auth.js의 auth_sessions. 회원 쪽에서는 정수 id로 다룬다)
 * 로그인 세션을 하나 만든다. 쿠키(JWT)에는 이 id만 담는다.
 */
export async function createSession(db: Db, userId: number, ttlSeconds: number): Promise<{ id: string; expiresAt: Date }> {
  // 추측할 수 없는 무작위 문자열(32바이트)을 세션 id로 쓴다.
  const id = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + ttlSeconds * 1000);
  const [user] = await db.select({ authId: users.authId }).from(users).where(eq(users.id, userId)).limit(1);
  if (!user) throw new Error("세션을 만들 회원이 없습니다.");
  // Auth.js 테이블은 문자열 회원 id(authId)를 쓰므로 정수 id에서 바꿔 넣는다.
  await db.insert(authSessions).values({ sessionToken: id, userId: user.authId, expires: expiresAt });
  return { id, expiresAt };
}

/** 살아 있는 세션의 회원(id, 이메일, 이름)을 한 번의 질의로 읽는다. 없으면 null */
export async function getSessionMember(db: Db, id: string): Promise<PublicUser | null> {
  const [row] = await db
    .select({ id: users.id, email: users.email, name: users.name })
    .from(authSessions)
    // 세션과 회원을 한 번에 합쳐(innerJoin) 질의 횟수를 줄인다.
    .innerJoin(users, eq(users.authId, authSessions.userId))
    // 만료 시각이 지금보다 뒤인 세션만 살아 있다.
    .where(and(eq(authSessions.sessionToken, id), gt(authSessions.expires, new Date())))
    .limit(1);
  return row ?? null;
}

/** 살아 있는 세션이면 회원 id, 아니면 null */
export async function getSessionUser(db: Db, id: string): Promise<number | null> {
  return (await getSessionMember(db, id))?.id ?? null;
}

/** 로그아웃: 세션 행을 지운다. */
export async function deleteSession(db: Db, id: string) {
  await db.delete(authSessions).where(eq(authSessions.sessionToken, id));
}

/**
 * 쌓이기만 하는 기록을 지운다: 만료된 세션(1.8.x의 sessions 포함), 하루 지난 시도 기록(제한 창은 길어야 1시간).
 * 매일 크론이 부른다. 데모 초기화를 끈 실제 운영에서도 DB가 계속 커지지 않게 한다.
 */
export async function purgeStaleRecords(db: Db): Promise<{ sessions: number; attempts: number }> {
  const now = new Date();
  const expired = await db.delete(authSessions).where(lt(authSessions.expires, now)).returning({ id: authSessions.sessionToken });
  const legacy = await db.delete(sessions).where(lt(sessions.expiresAt, now)).returning({ id: sessions.id });
  const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const old = await db.delete(loginAttempts).where(lt(loginAttempts.createdAt, dayAgo)).returning({ id: loginAttempts.id });
  return { sessions: expired.length + legacy.length, attempts: old.length };
}

/** 시도 제한 (로그인, 비회원 주문 조회, 상담 신청, 가입) */
export const LOGIN_WINDOW_MINUTES = 10;
export const LOGIN_MAX_FAILURES = 5;

/** windowMinutes 안에 max번에 닿으면 막는다. failuresOnly면 실패한 시도만 센다. */
export type RateLimit = { windowMinutes: number; max: number; failuresOnly: boolean };

/** 규칙 모음. satisfies로 모양은 검사하되 키 이름은 그대로 추론한다. */
export const RATE_LIMITS = {
  // 회원 로그인: 같은 이메일+IP로 10분에 5번 틀리면. IP를 함께 봐서 남의 계정을 다른 곳에서 잠그지 못한다
  memberLogin: { windowMinutes: LOGIN_WINDOW_MINUTES, max: LOGIN_MAX_FAILURES, failuresOnly: true },
  // 회원 로그인: 한 IP에서 여러 계정을 대입하면 10분에 30번
  memberLoginIp: { windowMinutes: LOGIN_WINDOW_MINUTES, max: 30, failuresOnly: true },
  // 어드민 로그인: IP별 10분에 5번
  adminLogin: { windowMinutes: LOGIN_WINDOW_MINUTES, max: LOGIN_MAX_FAILURES, failuresOnly: true },
  // 비회원 주문 조회: IP별로 맞지 않는 조회 10분에 10번 (주문 번호를 돌려 남의 주문을 찾지 못하게)
  orderLookup: { windowMinutes: 10, max: 10, failuresOnly: true },
  // 구매 상담 신청: IP별 1시간에 5번
  consult: { windowMinutes: 60, max: 5, failuresOnly: false },
  // 회원 가입: IP별 1시간에 5번
  signup: { windowMinutes: 60, max: 5, failuresOnly: false },
} satisfies Record<string, RateLimit>;

/** 시도 종류. 키 앞에 붙여 종류마다 기록을 따로 센다. */
export type AttemptKind = "member" | "member-ip" | "admin" | "lookup" | "consult" | "signup";

/** 개인정보(이메일·IP)를 그대로 남기지 않도록 해시한 키 */
export function attemptKey(kind: AttemptKind, value: string) {
  return createHash("sha256").update(`${kind}:${value.trim().toLowerCase()}`).digest("base64url");
}

/** 최근 기록이 한도에 닿았으면 true (기본: 회원 로그인 규칙) */
export async function isLockedOut(db: Db, key: string, limit: RateLimit = RATE_LIMITS.memberLogin): Promise<boolean> {
  // 창 시작 시각 이후의 기록만 센다.
  const since = new Date(Date.now() - limit.windowMinutes * 60 * 1000);
  const where = [eq(loginAttempts.key, key), gt(loginAttempts.createdAt, since)];
  // 실패만 세는 규칙이면 성공 기록은 뺀다.
  if (limit.failuresOnly) where.push(eq(loginAttempts.ok, false));
  const [row] = await db
    .select({ value: count() })
    .from(loginAttempts)
    .where(and(...where));
  return row.value >= limit.max;
}

/**
 * 시도를 기록한다. 로그인처럼 성공하면 실패 기록을 지우는 키는 clearOnSuccess(기본)로,
 * 상담 신청·가입처럼 성공한 횟수를 세는 키는 clearOnSuccess=false로 남긴다.
 */
export async function recordAttempt(db: Db, key: string, ok: boolean, clearOnSuccess = true) {
  if (ok && clearOnSuccess) await db.delete(loginAttempts).where(eq(loginAttempts.key, key));
  else await db.insert(loginAttempts).values({ key, ok });
}

/**
 * 한도 안이면 이번 시도를 먼저 기록해 자리를 잡고 그 기록 id를, 한도를 넘으면 null을 돌려준다.
 * "세고 나서 기록"하면 동시에 온 요청이 모두 같은 수를 읽고 통과한다. 먼저 기록하고 자기 기록까지 세면
 * 기록이 r번째로 들어간 요청은 r개 이상을 보므로, 동시에 몰려도 한도보다 많이 통과하지 못한다(넘친 요청은 자기 기록을 지움).
 * failuresOnly 규칙(로그인·주문 조회)은 실패로 기록해 두었다가 성공하면 releaseAttempt로 지운다.
 */
export async function reserveAttempt(db: Db, key: string, limit: RateLimit): Promise<number | null> {
  const [reserved] = await db.insert(loginAttempts).values({ key, ok: !limit.failuresOnly }).returning({ id: loginAttempts.id });
  const since = new Date(Date.now() - limit.windowMinutes * 60 * 1000);
  const where = [eq(loginAttempts.key, key), gt(loginAttempts.createdAt, since)];
  if (limit.failuresOnly) where.push(eq(loginAttempts.ok, false));
  const [row] = await db
    .select({ value: count() })
    .from(loginAttempts)
    .where(and(...where));
  // 자기 기록까지 센 값이 한도 이하면 통과.
  if (row.value <= limit.max) return reserved.id;
  await releaseAttempt(db, reserved.id);
  return null;
}

/** 잡아 둔 시도 기록을 지운다(실패로 세지 않을 결과일 때, 한도를 넘어 되돌릴 때). */
export async function releaseAttempt(db: Db, id: number) {
  await db.delete(loginAttempts).where(eq(loginAttempts.id, id));
}

/**
 * 장바구니·견적 동기화
 * 서버에 저장한 회원의 장바구니·견적을 읽는다. 없으면 null.
 */
export async function getMemberState(db: Db, userId: number) {
  return (await db.query.memberStates.findFirst({ where: eq(memberStates.userId, userId) })) ?? null;
}

/** 장바구니 저장: 행이 없으면 만들고 있으면 바꾼다(upsert). */
export async function saveMemberCart(db: Db, userId: number, cart: StoredCartLine[]) {
  await db
    .insert(memberStates)
    .values({ userId, cart })
    .onConflictDoUpdate({ target: memberStates.userId, set: { cart, updatedAt: new Date() } });
}

/** 견적 저장(null이면 견적을 비움). */
export async function saveMemberBuild(db: Db, userId: number, build: StoredBuild | null) {
  await db
    .insert(memberStates)
    .values({ userId, build })
    .onConflictDoUpdate({ target: memberStates.userId, set: { build, updatedAt: new Date() } });
}

/** 재입고 알림 */
/** 신청: 이미 있으면 그대로 둔다. */
export async function requestRestock(db: Db, userId: number, productId: string) {
  await db.insert(restockRequests).values({ userId, productId }).onConflictDoNothing();
}

/** 신청 취소. */
export async function cancelRestock(db: Db, userId: number, productId: string) {
  await db.delete(restockRequests).where(and(eq(restockRequests.userId, userId), eq(restockRequests.productId, productId)));
}

/** 신청했는지. */
export async function hasRestockRequest(db: Db, userId: number, productId: string) {
  return Boolean(
    await db.query.restockRequests.findFirst({
      where: and(eq(restockRequests.userId, userId), eq(restockRequests.productId, productId)),
    }),
  );
}

/** 내가 신청한 상품 id 목록. */
export async function listRestockByUser(db: Db, userId: number): Promise<string[]> {
  const rows = await db.select({ productId: restockRequests.productId }).from(restockRequests).where(eq(restockRequests.userId, userId));
  return rows.map((r) => r.productId);
}

/** 어드민용: 상품별 재입고 알림 신청 수 */
export async function restockCounts(db: Db): Promise<Record<string, number>> {
  const rows = await db
    // count(*)는 큰 정수로 오므로 ::int로 일반 숫자로 바꾼다.
    .select({ productId: restockRequests.productId, value: sql<number>`count(*)::int` })
    .from(restockRequests)
    .groupBy(restockRequests.productId);
  return Object.fromEntries(rows.map((r) => [r.productId, r.value]));
}
