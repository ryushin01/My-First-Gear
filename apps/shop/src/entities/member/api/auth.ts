// Auth.js(next-auth) 설정: 이메일·비밀번호(Credentials) 로그인, JWT 세션, 서버 세션 행(auth_sessions)과의 연결
// 서버에서만 쓰이게 하는 표시
import "server-only";
// Auth.js 본체와 로그인 실패 오류 기본 클래스
import NextAuth, { CredentialsSignin, type NextAuthConfig } from "next-auth";
// 이메일·비밀번호 공급자
import Credentials from "next-auth/providers/credentials";
// 쿠키·요청 헤더
import { cookies, headers } from "next/headers";
// 입력 검증 라이브러리
import { z } from "zod";
// 시도 제한·회원 확인·세션·어댑터 관련 DB 함수
import {
  attemptKey,
  authenticate,
  createAuthAdapter,
  createSession,
  deleteSession,
  getDb,
  hasDatabase,
  RATE_LIMITS,
  recordAttempt,
  releaseAttempt,
  reserveAttempt,
} from "@mfg/db";
// 요청자 IP 읽기
import { clientIp } from "@/shared/lib/server";
// 회원 이름 쿠키 이름
import { MEMBER_COOKIE } from "../model/cookie";

// Auth.js 사용자·세션 타입에 서버 세션 토큰 필드를 더한다.
declare module "next-auth" {
  // 로그인할 때 만든 auth_sessions 행의 토큰
  interface User {
    sessionToken?: string;
  }
  interface Session {
    sessionToken?: string;
  }
}

/** 세션 유지 기간(7일). JWT 쿠키와 auth_sessions 행이 같은 기간이다. */
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7;

/** 1.8.x까지 쓰던 세션 쿠키. 남아 있으면 로그인·로그아웃 때 지운다. */
const LEGACY_SESSION_COOKIE = "mfg_session";

/** 로그인 실패 이유. code는 서버 액션이 안내 문구를 고르는 데만 쓰고 화면에 그대로 내보내지 않는다. */
/** 시도 제한에 걸림(locked) */
export class LoginLockedError extends CredentialsSignin {
  code = "locked";
}
/** 회원 서버(DB)에 연결할 수 없음(offline) */
export class MemberServerOfflineError extends CredentialsSignin {
  code = "offline";
}

/** 로그인 입력 모양: 이메일 1~254자, 비밀번호 1~1024자 */
const credentialsSchema = z.object({
  email: z.string().trim().min(1).max(254),
  password: z.string().min(1).max(1024),
});

/**
 * 회원 세션 서명 키. Auth.js의 AUTH_SECRET 대신 저장소가 쓰던 MFG_SESSION_SECRET을 그대로 쓴다(새 비밀값 없음).
 * 운영(Vercel)에서는 꼭 있어야 하고, 이 컴퓨터에서 띄운 빌드는 로컬 전용 값을 쓴다.
 */
export function sessionSecret(): string {
  const value = process.env.MFG_SESSION_SECRET;
  if (value) return value;
  if (process.env.NODE_ENV === "production" && process.env.VERCEL) throw new Error("MFG_SESSION_SECRET이 필요합니다.");
  return "dev-only-session-secret";
}

/**
 * 이메일·비밀번호 확인. 비밀번호 대입 방지: 같은 이메일+IP로 10분에 5번, 한 IP에서 여러 계정으로 10분에 30번 틀리면 잠시 막는다.
 * 이메일만 보면 남의 이메일로 일부러 틀려 그 사람을 잠글 수 있어 IP를 함께 본다.
 * 비밀번호를 확인하기 전에 실패 자리를 먼저 잡는다(동시에 대입해도 한도를 넘지 못하게). 맞으면 그 자리를 지운다.
 */
async function authorize(input: Partial<Record<string, unknown>>) {
  // 입력 모양이 틀리면 로그인 실패
  const parsed = credentialsSchema.safeParse(input);
  if (!parsed.success) return null;
  // DB가 없으면 연결할 수 없다는 오류
  if (!hasDatabase()) throw new MemberServerOfflineError();
  const { email, password } = parsed.data;
  const db = getDb();
  // 이메일+IP, IP 두 가지 키로 시도 제한 자리를 잡는다.
  const ip = await clientIp();
  const key = attemptKey("member", `${email}|${ip ?? "local"}`);
  const ipKey = ip ? attemptKey("member-ip", ip) : null;
  const reserved = await reserveAttempt(db, key, RATE_LIMITS.memberLogin);
  const ipReserved = reserved !== null && ipKey ? await reserveAttempt(db, ipKey, RATE_LIMITS.memberLoginIp) : null;
  // 한도를 넘으면 잡은 자리를 돌려주고 잠김 오류를 던진다.
  if (reserved === null || (ipKey && ipReserved === null)) {
    if (reserved !== null) await releaseAttempt(db, reserved);
    throw new LoginLockedError();
  }
  // 이메일·비밀번호로 회원을 확인한다.
  // 틀리면 잡아 둔 자리가 그대로 실패 기록이 된다.
  const user = await authenticate(db, email, password);
  if (!user) return null;
  // 맞으면 이 이메일+IP의 실패 기록(잡아 둔 자리 포함)을 지우고
  await recordAttempt(db, key, true);
  // IP 쪽 자리도 돌려준 뒤
  if (ipReserved !== null) await releaseAttempt(db, ipReserved);
  // 서버 세션 행을 만들고 그 토큰을 JWT에 담을 값으로 돌려준다.
  const session = await createSession(db, user.id, SESSION_MAX_AGE);
  return { id: String(user.id), email: user.email, name: user.name, sessionToken: session.id };
}

/** https 요청이면 Secure 쿠키를 쓴다. */
async function secureCookie() {
  return (await headers()).get("x-forwarded-proto") === "https";
}

/** 요청마다 설정을 만든다(비밀값·DB 연결을 빌드할 때가 아니라 요청 시점에 읽음). */
function config(): NextAuthConfig {
  return {
    // 서명 키
    // 기존 users 테이블을 Auth.js 회원 테이블로 쓰는 어댑터. 비밀번호 로그인은 JWT 세션이라 어댑터를 거치지 않고,
    // 나중에 외부 로그인(OAuth)을 더하면 auth_accounts에 계정을 잇는다. DB가 없으면(오프라인) 어댑터 없이 뜬다.
    secret: sessionSecret(),
    // Credentials 공급자는 Auth.js에서 JWT 세션만 지원한다. 대신 JWT에 auth_sessions 토큰을 담아 서버에서 끊을 수 있게 한다.
    adapter: hasDatabase() ? createAuthAdapter(getDb()) : undefined,
    // Vercel(VERCEL 환경 변수)이 아닌 곳에서 띄운 프로덕션 빌드(pnpm start, E2E)도 요청 주소를 믿게 한다.
    session: { strategy: "jwt", maxAge: SESSION_MAX_AGE },
    // debug를 켜면 로그인 요청 본문(비밀번호)이 로그에 남으므로 끈다.
    trustHost: true,
    debug: false,
    // 비밀번호가 틀리거나 잠긴 것은 예상한 결과라 로그에 남기지 않는다. 다른 오류는 이름과 메시지만 남긴다.
    logger: {
      error(error) {
        if (error instanceof CredentialsSignin) return;
        console.error(`[auth] ${error.name}: ${error.message}`);
      },
      warn() {},
    },
    // 공급자: 이메일·비밀번호와 위의 확인 함수
    providers: [Credentials({ credentials: { email: {}, password: {} }, authorize })],
    callbacks: {
      // 로그인하면 서버 세션 토큰을 JWT에 담고
      jwt({ token, user }) {
        if (user?.sessionToken) token.sid = user.sessionToken;
        return token;
      },
      // 세션에는 그 토큰(sid)만 꺼내 준다.
      // JWT의 sid: auth_sessions 행의 토큰. 이 행이 없으면(로그아웃·데모 초기화·만료) 쿠키가 남아도 로그인이 아니다.
      session({ session, token }) {
        return { ...session, sessionToken: typeof token.sid === "string" ? token.sid : undefined };
      },
    },
    // 로그인·로그아웃 때 쿠키를 다룬다.
    events: {
      async signIn({ user }) {
        // 옛 세션 쿠키를 지우고
        const jar = await cookies();
        // 화면 표시용 이름 쿠키를 둔다.
        // 화면 표시용 이름. 인증에는 쓰지 않는다.
        jar.delete(LEGACY_SESSION_COOKIE);
        jar.set(MEMBER_COOKIE, encodeURIComponent(user.name ?? ""), {
          httpOnly: false,
          sameSite: "lax",
          secure: await secureCookie(),
          path: "/",
          maxAge: SESSION_MAX_AGE,
        });
      },
      // 로그아웃하면 서버 세션 행을 지우고 쿠키도 지운다.
      async signOut(message) {
        const sid = "token" in message ? message.token?.sid : undefined;
        if (typeof sid === "string" && hasDatabase()) await deleteSession(getDb(), sid);
        const jar = await cookies();
        jar.delete(MEMBER_COOKIE);
        jar.delete(LEGACY_SESSION_COOKIE);
      },
    },
  };
}

/** Auth.js 함수(세션 읽기, 로그인, 로그아웃)를 내보낸다. */
export const { auth, signIn, signOut } = NextAuth(config);
