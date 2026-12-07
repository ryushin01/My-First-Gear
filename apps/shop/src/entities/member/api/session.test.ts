// 회원 세션 시험(Auth.js 연결부)
import { beforeEach, describe, expect, it, vi } from "vitest";

/** 쿠키 저장소와 Auth.js·DB 함수를 가짜로 바꾸기 위한 공유 상태(모킹보다 먼저 만들어야 한다). */
const mocks = vi.hoisted(() => {
  // 쿠키 지도
  const jar = new Map<string, string>();
  return {
    jar,
    auth: vi.fn(),
    signIn: vi.fn(),
    signOut: vi.fn(),
    getSessionMember: vi.fn(),
    // 쿠키 저장소 흉내(이름으로 있는지·지우기·쓰기, 유효 시간 0이면 지움)
    cookies: {
      has: (name: string) => jar.has(name),
      delete: (name: string) => jar.delete(name),
      set: (name: string, value: string, options: { maxAge?: number }) => (options.maxAge === 0 ? jar.delete(name) : jar.set(name, value)),
    },
  };
});

// 서버 전용 표시, next/server, 쿠키, Auth.js 함수, DB 함수를 가짜로 바꾼다.
vi.mock("server-only", () => ({}));
vi.mock("next/server", () => ({ connection: async () => {} }));
vi.mock("next/headers", () => ({ cookies: async () => mocks.cookies }));
vi.mock("./auth", () => ({ auth: mocks.auth, signIn: mocks.signIn, signOut: mocks.signOut, sessionSecret: () => "test-secret" }));
vi.mock("@mfg/db", () => ({ getDb: () => ({}), hasDatabase: () => true, getSessionMember: mocks.getSessionMember }));

/** 가짜를 등록한 뒤에 시험 대상 모듈을 가져온다. */
const { getActionUserId, getSessionUser, memberTag, signInWithPassword } = await import("./session");
/** Auth.js의 CredentialsSignin과 같은 모양(type·code)의 오류 */

class CredentialsSignin extends Error {
  type = "CredentialsSignin";
  code = "credentials";
}
/** 시도 제한에 걸린 오류(code가 locked) */
class LockedError extends CredentialsSignin {
  code = "locked";
}

// 시험마다 가짜 호출 기록과 쿠키를 비운다.
beforeEach(() => {
  vi.clearAllMocks();
  mocks.jar.clear();
});

// Auth.js 회원 세션
describe("Auth.js 회원 세션", () => {
  // 로그인 결과: 성공, 틀린 비밀번호, 시도 제한을 구분하고 다른 오류는 그대로 던진다.
  it("로그인 결과: 성공, 틀린 비밀번호, 시도 제한을 구분하고 다른 오류는 그대로 던진다", async () => {
    // 성공하면 ok
    mocks.signIn.mockResolvedValueOnce("/");
    expect(await signInWithPassword("demo@myfirstgear.dev", "demo1234")).toEqual({ ok: true });
    expect(mocks.signIn).toHaveBeenCalledWith("credentials", { email: "demo@myfirstgear.dev", password: "demo1234", redirect: false });

    // 비밀번호가 틀리면 invalid
    mocks.signIn.mockRejectedValueOnce(new CredentialsSignin());
    expect(await signInWithPassword("demo@myfirstgear.dev", "x")).toEqual({ ok: false, reason: "invalid" });
    // 시도 제한이면 locked
    mocks.signIn.mockRejectedValueOnce(new LockedError());
    expect(await signInWithPassword("demo@myfirstgear.dev", "x")).toEqual({ ok: false, reason: "locked" });
    // 그 밖의 오류(DB 끊김)는 그대로 던진다.
    mocks.signIn.mockRejectedValueOnce(new Error("DB 끊김"));
    await expect(signInWithPassword("demo@myfirstgear.dev", "x")).rejects.toThrow("DB 끊김");
  });

  // JWT 쿠키가 있어도 서버 세션 행이 없으면 로그인이 아니고, 서버 액션은 남은 쿠키를 지운다.
  it("JWT 쿠키가 있어도 서버 세션 행이 없으면 로그인이 아니고, 서버 액션은 남은 쿠키를 지운다", async () => {
    // 세션 토큰이 있고 DB에 행이 있으면 회원이 나온다.
    mocks.auth.mockResolvedValue({ sessionToken: "sid-1", expires: "" });
    mocks.getSessionMember.mockResolvedValueOnce({ id: 1, email: "demo@myfirstgear.dev", name: "김기어" });
    expect(await getSessionUser()).toEqual({ id: 1, email: "demo@myfirstgear.dev", name: "김기어" });
    expect(mocks.getSessionMember).toHaveBeenCalledWith({}, "sid-1");

    // DB에 행이 없으면 null이고
    mocks.getSessionMember.mockResolvedValueOnce(null);
    // 남은 쿠키(Auth.js, 회원 표시)는
    mocks.jar.set("authjs.session-token", "jwt").set("mfg_member", "%EA%B9%80");
    expect(await getActionUserId()).toBeNull();
    // 서버 액션이 모두 지운다.
    expect([...mocks.jar.keys()]).toEqual([]);
  });

  // 세션이 없으면 DB를 읽지 않는다.
  it("세션이 없으면 DB를 읽지 않는다", async () => {
    mocks.auth.mockResolvedValue(null);
    expect(await getSessionUser()).toBeNull();
    expect(mocks.getSessionMember).not.toHaveBeenCalled();
  });

  // 회원 표식은 같은 회원이면 같고 회원마다 다르다(세션 비밀값으로 서명).
  it("회원 표식은 같은 회원이면 같고 회원마다 다르다(세션 비밀값으로 서명)", () => {
    expect(memberTag(1)).toBe(memberTag(1));
    expect(memberTag(1)).not.toBe(memberTag(2));
    expect(memberTag(1)).toHaveLength(22);
  });
});
