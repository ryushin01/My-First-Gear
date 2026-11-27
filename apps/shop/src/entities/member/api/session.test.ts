import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => {
  const jar = new Map<string, string>();
  return {
    jar,
    auth: vi.fn(),
    signIn: vi.fn(),
    signOut: vi.fn(),
    getSessionMember: vi.fn(),
    cookies: {
      has: (name: string) => jar.has(name),
      delete: (name: string) => jar.delete(name),
      set: (name: string, value: string, options: { maxAge?: number }) => (options.maxAge === 0 ? jar.delete(name) : jar.set(name, value)),
    },
  };
});

vi.mock("server-only", () => ({}));
vi.mock("next/server", () => ({ connection: async () => {} }));
vi.mock("next/headers", () => ({ cookies: async () => mocks.cookies }));
vi.mock("./auth", () => ({ auth: mocks.auth, signIn: mocks.signIn, signOut: mocks.signOut, sessionSecret: () => "test-secret" }));
vi.mock("@mfg/db", () => ({ getDb: () => ({}), hasDatabase: () => true, getSessionMember: mocks.getSessionMember }));

const { getActionUserId, getSessionUser, memberTag, signInWithPassword } = await import("./session");

/** Auth.js의 CredentialsSignin과 같은 모양(type·code)의 오류 */
class CredentialsSignin extends Error {
  type = "CredentialsSignin";
  code = "credentials";
}
class LockedError extends CredentialsSignin {
  code = "locked";
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.jar.clear();
});

describe("Auth.js 회원 세션", () => {
  it("로그인 결과: 성공, 틀린 비밀번호, 시도 제한을 구분하고 다른 오류는 그대로 던진다", async () => {
    mocks.signIn.mockResolvedValueOnce("/");
    expect(await signInWithPassword("demo@myfirstgear.dev", "demo1234")).toEqual({ ok: true });
    expect(mocks.signIn).toHaveBeenCalledWith("credentials", { email: "demo@myfirstgear.dev", password: "demo1234", redirect: false });

    mocks.signIn.mockRejectedValueOnce(new CredentialsSignin());
    expect(await signInWithPassword("demo@myfirstgear.dev", "x")).toEqual({ ok: false, reason: "invalid" });
    mocks.signIn.mockRejectedValueOnce(new LockedError());
    expect(await signInWithPassword("demo@myfirstgear.dev", "x")).toEqual({ ok: false, reason: "locked" });
    mocks.signIn.mockRejectedValueOnce(new Error("DB 끊김"));
    await expect(signInWithPassword("demo@myfirstgear.dev", "x")).rejects.toThrow("DB 끊김");
  });

  it("JWT 쿠키가 있어도 서버 세션 행이 없으면 로그인이 아니고, 서버 액션은 남은 쿠키를 지운다", async () => {
    mocks.auth.mockResolvedValue({ sessionToken: "sid-1", expires: "" });
    mocks.getSessionMember.mockResolvedValueOnce({ id: 1, email: "demo@myfirstgear.dev", name: "김기어" });
    expect(await getSessionUser()).toEqual({ id: 1, email: "demo@myfirstgear.dev", name: "김기어" });
    expect(mocks.getSessionMember).toHaveBeenCalledWith({}, "sid-1");

    mocks.getSessionMember.mockResolvedValueOnce(null);
    mocks.jar.set("authjs.session-token", "jwt").set("mfg_member", "%EA%B9%80");
    expect(await getActionUserId()).toBeNull();
    expect([...mocks.jar.keys()]).toEqual([]);
  });

  it("세션이 없으면 DB를 읽지 않는다", async () => {
    mocks.auth.mockResolvedValue(null);
    expect(await getSessionUser()).toBeNull();
    expect(mocks.getSessionMember).not.toHaveBeenCalled();
  });

  it("회원 표식은 같은 회원이면 같고 회원마다 다르다(세션 비밀값으로 서명)", () => {
    expect(memberTag(1)).toBe(memberTag(1));
    expect(memberTag(1)).not.toBe(memberTag(2));
    expect(memberTag(1)).toHaveLength(22);
  });
});
