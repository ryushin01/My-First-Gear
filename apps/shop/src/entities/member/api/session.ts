// 서버에서만 쓰이게 하는 표시
import "server-only";
// 표식 서명용 HMAC
import { createHmac } from "node:crypto";
// 요청 쿠키
import { cookies } from "next/headers";
// 요청 때마다 실행되게 하는 Next 함수
import { connection } from "next/server";
// DB 연결과 세션 회원 질의
import { getDb, getSessionMember, hasDatabase, type PublicUser } from "@mfg/db";
// 회원 이름 쿠키 이름
import { MEMBER_COOKIE } from "../model/cookie";
// Auth.js 함수(세션 읽기, 로그인, 로그아웃, 서명 비밀값)
import { auth, sessionSecret, signIn, signOut } from "./auth";

/** Auth.js 세션 쿠키 이름(https에서는 __Secure- 접두사). 서버 세션이 끝났을 때 지우는 데 쓴다. */
const AUTH_COOKIE = "authjs.session-token";
const SECURE_AUTH_COOKIE = `__Secure-${AUTH_COOKIE}`;

/**
 * 회원을 가리키는 짧은 표식(서명값). 이 기기의 장바구니·견적이 어느 회원 것인지 가리는 데 쓴다.
 * 회원 번호(가입 순서)를 드러내지 않고, 서명 키가 없으면 만들 수 없다.
 */
export function memberTag(userId: number): string {
  // 세션 비밀값으로 서명한 값의 앞 22자
  return createHmac("sha256", sessionSecret()).update(`member:${userId}`).digest("base64url").slice(0, 22);
}

/**
 * 로그인한 회원(id, 이메일, 이름). Auth.js 세션(JWT 쿠키)에 담긴 토큰으로 auth_sessions와 회원을 한 번의 질의로 읽는다.
 * 행이 없으면(로그아웃·데모 초기화·만료) 쿠키가 남아 있어도 null이다. 쿠키를 읽으므로 부르는 곳은 동적으로 렌더링된다.
 */
export async function getSessionUser(): Promise<PublicUser | null> {
  // 요청 시점에만 실행한다 (정적 셸 생성 때 실행하지 않음)
  await connection();
  // DB가 없으면 로그인한 회원도 없다.
  if (!hasDatabase()) return null;
  // Auth.js 세션에서 토큰을 읽고
  const session = await auth();
  if (!session?.sessionToken) return null;
  // 토큰으로 세션 행과 회원을 읽는다.
  return getSessionMember(getDb(), session.sessionToken);
}

/** 로그인한 회원 번호(없으면 null) */
export async function getSessionUserId(): Promise<number | null> {
  return (await getSessionUser())?.id ?? null;
}

/**
 * 서버 액션용 회원 확인. 서버 세션이 없는데(매일 새벽 데모 초기화, 만료 등) 쿠키가 남아 있으면 쿠키를 지운다.
 * 화면 표시용 쿠키(mfg_member)만 남으면 머리글·찜·후기 폼이 계속 회원으로 그려지므로,
 * 지우면 Next가 화면을 새로 그려 로그인 전 모습으로 돌아간다.
 */
export async function getActionUserId(): Promise<number | null> {
  const id = await getSessionUserId();
  // 서버 세션이 없는데 DB가 있으면
  if (id === null && hasDatabase()) {
    const jar = await cookies();
    // 남은 쿠키가 하나라도 있을 때
    if (jar.has(AUTH_COOKIE) || jar.has(SECURE_AUTH_COOKIE) || jar.has(MEMBER_COOKIE)) {
      // Auth.js 세션 쿠키를 지운다.
      // __Secure- 쿠키는 Secure 속성을 붙여야 브라우저가 지운다.
      jar.delete(AUTH_COOKIE);
      if (jar.has(SECURE_AUTH_COOKIE)) jar.set(SECURE_AUTH_COOKIE, "", { secure: true, httpOnly: true, sameSite: "lax", path: "/", maxAge: 0 });
      // 회원 표시 쿠키도 지운다.
      jar.delete(MEMBER_COOKIE);
    }
  }
  return id;
}

/** 비밀번호 로그인 결과. 실패 이유는 안내 문구를 고르는 데만 쓴다. */
export type SignInResult = { ok: true } | { ok: false; reason: "invalid" | "locked" | "offline" };

/**
 * Auth.js Credentials 공급자로 로그인한다. 시도 제한·비밀번호 확인·세션 행 만들기는 authorize(auth.ts)가 하고,
 * 성공하면 Auth.js가 HttpOnly·SameSite=Lax(https면 Secure) 세션 쿠키를 둔다.
 * 서버 액션 안에서만 부른다(Next 서버 액션의 Origin 검사가 CSRF를 막음).
 */
export async function signInWithPassword(email: string, password: string): Promise<SignInResult> {
  try {
    await signIn("credentials", { email, password, redirect: false });
    return { ok: true };
  } catch (error) {
    // Auth.js의 CredentialsSignin(authorize가 null을 돌려주거나 LoginLockedError 등을 던짐)만 로그인 실패로 본다.
    if (error instanceof Error && "type" in error && error.type === "CredentialsSignin") {
      // 실패 이유(code)에 따라 잠김·연결 없음·잘못됨으로 나눈다.
      const code = "code" in error ? error.code : undefined;
      if (code === "locked") return { ok: false, reason: "locked" };
      if (code === "offline") return { ok: false, reason: "offline" };
      return { ok: false, reason: "invalid" };
    }
    // 그 밖의 오류는 그대로 던진다.
    throw error;
  }
}

/** 로그아웃: auth_sessions 행을 지우고(그 쿠키는 바로 무효) 세션·표시용 쿠키를 지운다. */
export async function endSession() {
  await signOut({ redirect: false });
}
