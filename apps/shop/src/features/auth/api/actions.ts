"use server";

import { z } from "zod";
import { AuthError, createUser, DEMO_MEMBER, getDb, hasDatabase, LOGIN_WINDOW_MINUTES, attemptKey, RATE_LIMITS, reserveAttempt } from "@mfg/db";
import { endSession, signInWithPassword, type SignInResult } from "@/entities/member/index.server";
import { ACTION_FAILED_MESSAGE, EMAIL_PATTERN } from "@/shared/lib";
import { clientIp, guardAction } from "@/shared/lib/server";

/** values: 실패했을 때 입력값을 되돌려 준다. (React 폼 액션은 제출 뒤 폼을 비우므로 다시 채운다) */
export type AuthState = {
  ok: boolean;
  message: string;
  errors?: Record<string, string>;
  next?: string;
  values?: Record<string, string>;
} | null;

const NO_DB = "지금은 회원 서버에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.";

function safeNext(value: FormDataEntryValue | null) {
  const next = String(value ?? "/my");
  return next.startsWith("/") && !next.startsWith("//") ? next : "/my";
}

const LOGIN_FAILED: Record<Exclude<SignInResult, { ok: true }>["reason"], string> = {
  invalid: "이메일 또는 비밀번호가 맞지 않습니다.",
  locked: `로그인에 여러 번 실패해 ${LOGIN_WINDOW_MINUTES}분 동안 막았습니다. 잠시 뒤 다시 시도해 주세요.`,
  offline: NO_DB,
};

const loginSchema = z.object({ email: z.string().trim().max(254), password: z.string().max(1024) });

export async function loginAction(_: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = loginSchema.safeParse({ email: formData.get("email") ?? "", password: formData.get("password") ?? "" });
  const email = parsed.success ? parsed.data.email : "";
  const password = parsed.success ? parsed.data.password : "";
  const errors: Record<string, string> = {};
  if (!email) errors.email = "이메일을 입력해 주세요.";
  if (!password) errors.password = "비밀번호를 입력해 주세요.";
  const values = { email };
  if (Object.keys(errors).length) return { ok: false, message: "입력 내용을 확인해 주세요.", errors, values };
  if (!hasDatabase()) return { ok: false, message: NO_DB, values };

  return guardAction<AuthState>(
    "login",
    async () => {
      // 시도 제한·비밀번호 확인·세션은 Auth.js Credentials 공급자(entities/member/api/auth.ts)가 맡는다.
      const result = await signInWithPassword(email, password);
      if (!result.ok) return { ok: false, message: LOGIN_FAILED[result.reason], values };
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
      const result = await signInWithPassword(DEMO_MEMBER.email, DEMO_MEMBER.password);
      if (!result.ok) return { ok: false, message: result.reason === "invalid" ? ACTION_FAILED_MESSAGE : LOGIN_FAILED[result.reason] };
      return { ok: true, message: "데모 회원으로 들어왔습니다.", next: safeNext(formData.get("next")) };
    },
    () => ({ ok: false, message: ACTION_FAILED_MESSAGE }),
  );
}

export async function signupAction(_: AuthState, formData: FormData): Promise<AuthState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const errors: Record<string, string> = {};
  if (!name) errors.name = "이름을 입력해 주세요.";
  else if ([...name].length > 20) errors.name = "이름은 20자 이하로 입력해 주세요.";
  if (!EMAIL_PATTERN.test(email)) errors.email = "이메일 주소 형식이 아닙니다. 예: gear@example.com";
  if (password.length < 8) errors.password = "비밀번호는 8자 이상으로 입력해 주세요.";
  else if (password.length > 1024) errors.password = "비밀번호는 1024자 이하로 입력해 주세요.";
  if (formData.get("agree") !== "on") errors.agree = "개인정보 수집에 동의해야 가입할 수 있습니다.";
  const values = { name, email, agree: formData.get("agree") === "on" ? "on" : "" };
  if (Object.keys(errors).length) return { ok: false, message: "입력 내용을 확인해 주세요.", errors, values };
  if (!hasDatabase()) return { ok: false, message: NO_DB, values };

  return guardAction<AuthState>(
    "signup",
    async () => {
      const db = getDb();
      // 가입으로 DB를 채우지 못하게 한 IP에서 1시간에 5번까지 받는다.
      const ip = await clientIp();
      const key = ip ? attemptKey("signup", ip) : null;
      // 자리를 먼저 잡고 센다(동시에 몰려도 한도를 넘지 못하게).
      if (key && (await reserveAttempt(db, key, RATE_LIMITS.signup)) === null) {
        return { ok: false, message: "가입 요청이 많아 잠시 막았습니다. 1시간 뒤 다시 시도해 주세요.", values };
      }
      try {
        const user = await createUser(db, { name, email, password });
        // 가입한 비밀번호로 Auth.js 로그인을 한 번 거친다(세션 만들기를 한 곳에서만 함).
        const result = await signInWithPassword(email, password);
        if (!result.ok) return { ok: false, message: "가입했지만 로그인하지 못했습니다. 로그인 화면에서 다시 시도해 주세요.", values };
        return { ok: true, message: `${user.name}님, 가입을 환영합니다.`, next: safeNext(formData.get("next")) };
      } catch (error) {
        if (error instanceof AuthError) return { ok: false, message: error.message, errors: { email: error.message }, values };
        throw error;
      }
    },
    () => ({ ok: false, message: ACTION_FAILED_MESSAGE, values }),
  );
}

export async function logoutAction() {
  await endSession();
}
