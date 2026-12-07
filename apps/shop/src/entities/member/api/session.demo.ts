// 정적 데모 빌드에서 session.ts 대신 쓰는 브라우저 회원 세션.
// Auth.js(서버 쿠키) 대신 브라우저 DB(auth_sessions)의 세션 토큰을 localStorage에 둔다. 회원 확인·세션 만들기는 서버와 같은 DB 함수를 쓴다.
// 서버와 같은 회원 확인·세션 DB 함수
import { authenticate, createSession, deleteSession, getDb, getSessionMember, hasDatabase, type PublicUser } from "@mfg/db";
// 회원 이름 쿠키 이름
import { MEMBER_COOKIE } from "../model/cookie";

/** 세션 토큰을 저장할 키 */
const TOKEN_KEY = "mfg-demo-session";
/** 세션 유효 시간(7일) */
const SESSION_MAX_AGE = 60 * 60 * 24 * 7;

/** 로그인 결과: 성공, 또는 실패 이유(잘못됨, 잠김, 연결 없음) */
export type SignInResult = { ok: true } | { ok: false; reason: "invalid" | "locked" | "offline" };

/** 화면 표시용 쿠키에 회원 이름을 적는다(null이면 지운다). */
function setMemberCookie(name: string | null) {
  // 서버(Next 쿠키)와 같이 두 번 인코딩해 둔다(readMemberName이 두 번 푼다).
  const value = name === null ? "" : encodeURIComponent(encodeURIComponent(name));
  document.cookie = `${MEMBER_COOKIE}=${value}; path=/; samesite=lax; max-age=${name === null ? 0 : SESSION_MAX_AGE}`;
}
/** 이 기기의 장바구니·견적이 어느 회원 것인지 가리는 표식. 데모는 이 브라우저 안에서만 쓰므로 회원 번호로 만든다. */

export function memberTag(userId: number): string {
  return `demo-member-${userId}`;
}

/** 저장된 세션 토큰으로 회원을 읽는다. DB나 토큰이 없으면 null */
export async function getSessionUser(): Promise<PublicUser | null> {
  if (!hasDatabase()) return null;
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) return null;
  return getSessionMember(getDb(), token);
}

/** 로그인한 회원 번호(없으면 null) */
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

/** 이메일·비밀번호로 로그인한다. */
export async function signInWithPassword(email: string, password: string): Promise<SignInResult> {
  // DB가 없으면 연결 없음
  if (!hasDatabase()) return { ok: false, reason: "offline" };
  const db = getDb();
  // 회원을 확인하고 없으면 잘못됨
  const user = await authenticate(db, email, password);
  if (!user) return { ok: false, reason: "invalid" };
  // 세션을 만들어 토큰을 저장하고
  const session = await createSession(db, user.id, SESSION_MAX_AGE);
  localStorage.setItem(TOKEN_KEY, session.id);
  // 표시용 쿠키에 이름을 적는다.
  setMemberCookie(user.name);
  return { ok: true };
}

/** 로그아웃: DB의 세션을 지우고 토큰과 쿠키를 지운다. */
export async function endSession() {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token && hasDatabase()) await deleteSession(getDb(), token);
  localStorage.removeItem(TOKEN_KEY);
  setMemberCookie(null);
}
