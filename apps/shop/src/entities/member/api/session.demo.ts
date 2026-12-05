// 정적 데모 빌드에서 session.ts 대신 쓰는 브라우저 회원 세션.
// Auth.js(서버 쿠키) 대신 브라우저 DB(auth_sessions)의 세션 토큰을 localStorage에 둔다. 회원 확인·세션 만들기는 서버와 같은 DB 함수를 쓴다.
import { authenticate, createSession, deleteSession, getDb, getSessionMember, hasDatabase, type PublicUser } from "@mfg/db";
import { MEMBER_COOKIE } from "../model/cookie";

const TOKEN_KEY = "mfg-demo-session";
const SESSION_MAX_AGE = 60 * 60 * 24 * 7;

export type SignInResult = { ok: true } | { ok: false; reason: "invalid" | "locked" | "offline" };

function setMemberCookie(name: string | null) {
  // 서버(Next 쿠키)와 같이 두 번 인코딩해 둔다(readMemberName이 두 번 푼다).
  const value = name === null ? "" : encodeURIComponent(encodeURIComponent(name));
  document.cookie = `${MEMBER_COOKIE}=${value}; path=/; samesite=lax; max-age=${name === null ? 0 : SESSION_MAX_AGE}`;
}

/** 이 기기의 장바구니·견적이 어느 회원 것인지 가리는 표식. 데모는 이 브라우저 안에서만 쓰므로 회원 번호로 만든다. */
export function memberTag(userId: number): string {
  return `demo-member-${userId}`;
}

export async function getSessionUser(): Promise<PublicUser | null> {
  if (!hasDatabase()) return null;
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) return null;
  return getSessionMember(getDb(), token);
}

export async function getSessionUserId(): Promise<number | null> {
  return (await getSessionUser())?.id ?? null;
}

/** 세션이 끝났는데(데이터 초기화 등) 표시용 쿠키가 남아 있으면 지운다. */
export async function getActionUserId(): Promise<number | null> {
  const id = await getSessionUserId();
  if (id === null && hasDatabase()) {
    localStorage.removeItem(TOKEN_KEY);
    setMemberCookie(null);
  }
  return id;
}

export async function signInWithPassword(email: string, password: string): Promise<SignInResult> {
  if (!hasDatabase()) return { ok: false, reason: "offline" };
  const db = getDb();
  const user = await authenticate(db, email, password);
  if (!user) return { ok: false, reason: "invalid" };
  const session = await createSession(db, user.id, SESSION_MAX_AGE);
  localStorage.setItem(TOKEN_KEY, session.id);
  setMemberCookie(user.name);
  return { ok: true };
}

export async function endSession() {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token && hasDatabase()) await deleteSession(getDb(), token);
  localStorage.removeItem(TOKEN_KEY);
  setMemberCookie(null);
}
