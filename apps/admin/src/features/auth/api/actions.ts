// 서버에서만 실행되는 서버 액션 파일
"use server";

// 쿠키·요청 헤더
import { cookies, headers } from "next/headers";
// 이동 함수
import { redirect } from "next/navigation";
// 공통 안내, 세션 값 만들기, 쿠키 이름과 유효 시간
import { ACTION_FAILED_MESSAGE, createSessionValue, SESSION_COOKIE, SESSION_TTL_SECONDS } from "@/shared/lib";
// 오류 방어와 비밀번호 비교
import { guardAction, samePassword } from "@/shared/lib/server";
// 액션 결과 타입
import type { ActionState } from "@/shared/ui";
// 시도 제한 함수와 DB 연결
import { attemptKey, getDb, hasDatabase, LOGIN_WINDOW_MINUTES, RATE_LIMITS, recordAttempt, reserveAttempt } from "@mfg/db";
// 데모 비밀번호 안내와 사용 여부
import { DEMO_PASSWORD_HINT, usesDemoPassword } from "../model/demo";

/** 비밀번호 로그인 서버 액션 */
export async function loginAction(_: ActionState, formData: FormData): Promise<ActionState> {
  return signIn(String(formData.get("password") ?? ""), formData);
}
/** "데모로 둘러보기": 데모 비밀번호를 쓰는 동안(MFG_ADMIN_PASSWORD가 없거나 데모 값)에만 비밀번호 없이 들어간다. */

export async function demoLoginAction(_: ActionState, formData: FormData): Promise<ActionState> {
  // 운영 비밀번호가 정해져 있으면 거절한다.
  if (!usesDemoPassword()) return { ok: false, message: "데모 입장을 쓸 수 없습니다. 비밀번호로 로그인해 주세요." };
  // 데모 비밀번호로 로그인한 것과 같게 처리한다.
  return signIn(DEMO_PASSWORD_HINT, formData);
}

/** 로그인 처리의 공통 부분 */
async function signIn(password: string, formData: FormData): Promise<ActionState> {
  // 공개 포트폴리오 데모라 따로 정하지 않으면 데모 비밀번호를 쓴다. (데이터는 매일 초기화)
  const expected = process.env.MFG_ADMIN_PASSWORD || DEMO_PASSWORD_HINT;
  return guardAction<ActionState>(
    "admin-login",
    async () => {
      // 같은 IP에서 10분 안에 5번 틀리면 잠시 막는다 (비밀번호 대입 방지).
      // 프록시가 붙여 준 헤더에서 첫 번째 IP를 읽는다.
      const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
      const key = attemptKey("admin", ip);
      // DB가 없으면 시도 제한 없이 진행한다.
      const db = hasDatabase() ? getDb() : null;
      // 비밀번호를 확인하기 전에 실패 자리를 먼저 잡는다(동시에 대입해도 한도를 넘지 못하게). 맞으면 지운다.
      if (db && (await reserveAttempt(db, key, RATE_LIMITS.adminLogin)) === null) {
        return { ok: false, message: `로그인에 여러 번 실패해 ${LOGIN_WINDOW_MINUTES}분 동안 막았습니다. 잠시 뒤 다시 시도해 주세요.` };
      }
      // 비밀번호를 일정한 시간에 비교한다.
      const ok = samePassword(password, expected);
      // 맞으면 실패 기록(잡아 둔 자리 포함)을 지운다.
      if (db && ok) await recordAttempt(db, key, true);
      // 틀리면 안내한다.
      if (!ok) {
        return { ok: false, message: "비밀번호가 맞지 않습니다. 다시 입력해 주세요." };
      }
      const jar = await cookies();
      // https로 들어온 요청에서만 Secure를 붙인다. (로컬 http 프로덕션 빌드에서도 로그인되게)
      const secure = (await headers()).get("x-forwarded-proto") === "https";
      // 세션 쿠키를 심는다: 스크립트가 읽지 못하고(httpOnly), 다른 사이트 요청에는 붙지 않으며(lax), 유효 시간이 있다.
      jar.set(SESSION_COOKIE, await createSessionValue(), {
        httpOnly: true,
        sameSite: "lax",
        secure,
        path: "/",
        maxAge: SESSION_TTL_SECONDS,
      });
      // 로그인 뒤 갈 곳은 같은 사이트의 경로일 때만 따르고(외부 주소로 보내는 공격 방지), 아니면 대시보드로 보낸다.
      const next = String(formData.get("next") ?? "/");
      redirect(next.startsWith("/") && !next.startsWith("//") ? next : "/");
    },
    () => ({ ok: false, message: ACTION_FAILED_MESSAGE }),
  );
}

/** 로그아웃: 세션 쿠키를 지우고 로그인 화면으로 보낸다. */
export async function logoutAction() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/login");
}
