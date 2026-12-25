// 로그인 폼 시험(접근성 검사 포함)
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
// 접근성 자동 검사 도구(axe)
import axe from "axe-core";
import { describe, expect, it, vi } from "vitest";
import { DemoLoginButton, LoginForm } from "./AuthForms";

/** 로그인·데모 로그인 서버 액션을 가짜 함수로 바꾼다. */
const { loginAction, demoLoginAction } = vi.hoisted(() => ({ loginAction: vi.fn(), demoLoginAction: vi.fn() }));
// 폼이 가져오는 액션 모듈 전체를 가짜로 대신한다.
vi.mock("../api/actions", () => ({ loginAction, demoLoginAction, signupAction: vi.fn(), logoutAction: vi.fn() }));

// 로그인 화면(Auth.js Credentials)
describe("로그인 화면(Auth.js Credentials)", () => {
  // 로그인에 실패하면 이유를 알리고 입력한 이메일을 남긴다.
  it("로그인에 실패하면 이유를 알리고 입력한 이메일을 남긴다", async () => {
    // 로그인 실패(10분 차단)를 흉내 낸다. 실패 결과에는 입력값이 들어 있다.
    loginAction.mockResolvedValue({ ok: false, message: "로그인에 여러 번 실패해 10분 동안 막았습니다.", values: { email: "demo@myfirstgear.dev" } });
    // 로그인 뒤 갈 곳을 넘겨 그리고
    render(<LoginForm next="/my" />);
    // 이메일과
    await userEvent.type(screen.getByRole("textbox", { name: /이메일/ }), "demo@myfirstgear.dev");
    // 비밀번호를 입력해
    await userEvent.type(screen.getByLabelText(/^비밀번호/), "wrong");
    // 로그인을 누르면
    await userEvent.click(screen.getByRole("button", { name: "로그인" }));
    // 실패 안내(role=alert)가 나타나고
    expect(await screen.findByRole("alert")).toHaveTextContent("막았습니다");
    // 이메일 입력칸에는 입력했던 값이 남아 있다.
    expect(screen.getByRole("textbox", { name: /이메일/ })).toHaveValue("demo@myfirstgear.dev");
    // 액션이 받은 폼 값에
    const sent: FormData = loginAction.mock.calls[0][1];
    // 로그인 뒤 갈 곳이 담겨 있다.
    expect(sent.get("next")).toBe("/my");
  });

  // 데모 회원으로 둘러보기 버튼은 데모 입장 액션을 부르고, 실패하면 알린다.
  it("데모 회원으로 둘러보기 버튼은 데모 입장 액션을 부르고, 실패하면 알린다", async () => {
    // 데모 로그인 실패를 흉내 낸다.
    demoLoginAction.mockResolvedValue({ ok: false, message: "지금은 회원 서버에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요." });
    const { container } = render(<DemoLoginButton next="/my" />);
    // 접근성 위반이 없다.
    expect((await axe.run(container)).violations).toEqual([]);
    // 매일 초기화가 아니라, 화면 위 버튼으로 되돌린다고 안내한다.
    expect(screen.getByText(/데모 회원\(김기어\)/)).toHaveTextContent("데모 데이터 처음 상태로");
    // 버튼을 누르면
    await userEvent.click(screen.getByRole("button", { name: "데모 회원으로 둘러보기" }));
    // 실패 안내가 나타나고
    expect(await screen.findByRole("alert")).toHaveTextContent("회원 서버에 연결할 수 없습니다");
    // 액션은 한 번만 불린다.
    expect(demoLoginAction).toHaveBeenCalledTimes(1);
  });
});
