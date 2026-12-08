// 서버에서만 실행되는 서버 액션 파일
"use server";

// 입력 검증 라이브러리
import { z } from "zod";
// 회원·시도 제한·데모 회원 관련 DB 함수
import { AuthError, createUser, DEMO_MEMBER, getDb, hasDatabase, LOGIN_WINDOW_MINUTES, attemptKey, RATE_LIMITS, reserveAttempt } from "@mfg/db";
// 세션 종료, 비밀번호 로그인과 결과 타입
import { endSession, signInWithPassword, type SignInResult } from "@/entities/member/index.server";
// 공통 안내와 이메일 형식
import { ACTION_FAILED_MESSAGE, EMAIL_PATTERN } from "@/shared/lib";
// 요청자 IP와 오류 방어
import { clientIp, guardAction } from "@/shared/lib/server";

/**
 * values: 실패했을 때 입력값을 되돌려 준다. (React 폼 액션은 제출 뒤 폼을 비우므로 다시 채운다)
 * 결과 상태: 성공 여부, 안내, 칸별 오류, 이동할 곳, 입력값
 */
export type AuthState = {
  ok: boolean;
  message: string;
  errors?: Record<string, string>;
  next?: string;
  values?: Record<string, string>;
} | null;

/** DB가 없을 때의 안내 */
const NO_DB = "지금은 회원 서버에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.";

/** 로그인 뒤 갈 곳은 같은 사이트의 경로일 때만 따른다(외부 주소로 보내는 공격 방지). 아니면 마이페이지 */
function safeNext(value: FormDataEntryValue | null) {
  const next = String(value ?? "/my");
  return next.startsWith("/") && !next.startsWith("//") ? next : "/my";
}

/** 로그인 실패 이유별 안내 문구 */
const LOGIN_FAILED: Record<Exclude<SignInResult, { ok: true }>["reason"], string> = {
  invalid: "이메일 또는 비밀번호가 맞지 않습니다.",
  locked: `로그인에 여러 번 실패해 ${LOGIN_WINDOW_MINUTES}분 동안 막았습니다. 잠시 뒤 다시 시도해 주세요.`,
  offline: NO_DB,
};

/** 로그인 입력 모양: 이메일은 254자, 비밀번호는 1024자까지 */
const loginSchema = z.object({ email: z.string().trim().max(254), password: z.string().max(1024) });

/** 비밀번호 로그인 서버 액션 */
export async function loginAction(_: AuthState, formData: FormData): Promise<AuthState> {
  // 입력을 검증해 이메일·비밀번호를 읽는다.
  const parsed = loginSchema.safeParse({ email: formData.get("email") ?? "", password: formData.get("password") ?? "" });
  const email = parsed.success ? parsed.data.email : "";
  const password = parsed.success ? parsed.data.password : "";
  // 칸별 오류를 모은다.
  const errors: Record<string, string> = {};
  if (!email) errors.email = "이메일을 입력해 주세요.";
  if (!password) errors.password = "비밀번호를 입력해 주세요.";
  // 실패하면 이메일은 되돌려 준다(비밀번호는 돌려주지 않는다).
  const values = { email };
  // 입력 문제가 있으면 오류와 입력값을 돌려준다.
  if (Object.keys(errors).length) return { ok: false, message: "입력 내용을 확인해 주세요.", errors, values };
  // DB가 없으면 안내한다.
  if (!hasDatabase()) return { ok: false, message: NO_DB, values };

  // 예상 못 한 오류는 방어 함수가 실패 상태로 바꾼다.
  return guardAction<AuthState>(
    "login",
    // 시도 제한·비밀번호 확인·세션은 Auth.js Credentials 공급자(entities/member/api/auth.ts)가 맡는다.
    async () => {
      const result = await signInWithPassword(email, password);
      // 실패하면 이유별 안내를 돌려준다.
      if (!result.ok) return { ok: false, message: LOGIN_FAILED[result.reason], values };
      // 성공하면 이동할 곳을 함께 돌려준다.
      return { ok: true, message: "반갑습니다.", next: safeNext(formData.get("next")) };
    },
    () => ({ ok: false, message: ACTION_FAILED_MESSAGE, values }),
  );
}

/** "데모 회원으로 둘러보기": 공개 데모 계정(README·로그인 화면에 적힌 값)으로 바로 로그인한다. 시도 제한은 같은 규칙을 탄다. */
export async function demoLoginAction(_: AuthState, formData: FormData): Promise<AuthState> {
  if (!hasDatabase()) return { ok: false, message: NO_DB };
  return guardAction<AuthState>(
    "demo-login",
    async () => {
      // 데모 계정으로 로그인한다.
      const result = await signInWithPassword(DEMO_MEMBER.email, DEMO_MEMBER.password);
      // 비밀번호가 안 맞는 경우(데모 계정이 바뀐 경우)는 사용자에게 줄 말이 없어 공통 실패 안내를 쓴다.
      if (!result.ok) return { ok: false, message: result.reason === "invalid" ? ACTION_FAILED_MESSAGE : LOGIN_FAILED[result.reason] };
      return { ok: true, message: "데모 회원으로 들어왔습니다.", next: safeNext(formData.get("next")) };
    },
    () => ({ ok: false, message: ACTION_FAILED_MESSAGE }),
  );
}

/** 회원 가입 서버 액션 */
export async function signupAction(_: AuthState, formData: FormData): Promise<AuthState> {
  // 이름·이메일·비밀번호를 읽는다.
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  // 칸별 오류를 모은다.
  const errors: Record<string, string> = {};
  // 이름은 필수이고 20자 이하(이모지도 한 글자로 센다)
  if (!name) errors.name = "이름을 입력해 주세요.";
  else if ([...name].length > 20) errors.name = "이름은 20자 이하로 입력해 주세요.";
  // 이메일 형식
  if (!EMAIL_PATTERN.test(email)) errors.email = "이메일 주소 형식이 아닙니다. 예: gear@example.com";
  // 비밀번호는 8자 이상 1024자 이하
  if (password.length < 8) errors.password = "비밀번호는 8자 이상으로 입력해 주세요.";
  else if (password.length > 1024) errors.password = "비밀번호는 1024자 이하로 입력해 주세요.";
  // 개인정보 수집 동의가 필요하다.
  if (formData.get("agree") !== "on") errors.agree = "개인정보 수집에 동의해야 가입할 수 있습니다.";
  // 실패하면 이름·이메일·동의는 되돌려 준다.
  const values = { name, email, agree: formData.get("agree") === "on" ? "on" : "" };
  if (Object.keys(errors).length) return { ok: false, message: "입력 내용을 확인해 주세요.", errors, values };
  if (!hasDatabase()) return { ok: false, message: NO_DB, values };

  return guardAction<AuthState>(
    "signup",
    async () => {
      // 가입으로 DB를 채우지 못하게 한 IP에서 1시간에 5번까지 받는다.
      const db = getDb();
      const ip = await clientIp();
      // 자리를 먼저 잡고 센다(동시에 몰려도 한도를 넘지 못하게).
      const key = ip ? attemptKey("signup", ip) : null;
      if (key && (await reserveAttempt(db, key, RATE_LIMITS.signup)) === null) {
        return { ok: false, message: "가입 요청이 많아 잠시 막았습니다. 1시간 뒤 다시 시도해 주세요.", values };
      }
      // 회원을 만들고
      try {
        // 가입한 비밀번호로 Auth.js 로그인을 한 번 거친다(세션 만들기를 한 곳에서만 함).
        const user = await createUser(db, { name, email, password });
        const result = await signInWithPassword(email, password);
        if (!result.ok) return { ok: false, message: "가입했지만 로그인하지 못했습니다. 로그인 화면에서 다시 시도해 주세요.", values };
        return { ok: true, message: `${user.name}님, 가입을 환영합니다.`, next: safeNext(formData.get("next")) };
      } catch (error) {
        // 이미 있는 이메일 등 안내용 오류는 그대로 보여 주고
        if (error instanceof AuthError) return { ok: false, message: error.message, errors: { email: error.message }, values };
        // 그 밖의 오류는 위로 올려 방어 함수가 처리한다.
        throw error;
      }
    },
    () => ({ ok: false, message: ACTION_FAILED_MESSAGE, values }),
  );
}

/** 로그아웃: 세션을 끝낸다. */
export async function logoutAction() {
  await endSession();
}
