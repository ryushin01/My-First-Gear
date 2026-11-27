import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { describe, expect, it, vi } from "vitest";
import { DemoLoginButton, LoginForm } from "./AuthForms";

const { loginAction, demoLoginAction } = vi.hoisted(() => ({ loginAction: vi.fn(), demoLoginAction: vi.fn() }));
vi.mock("../api/actions", () => ({ loginAction, demoLoginAction, signupAction: vi.fn(), logoutAction: vi.fn() }));

describe("로그인 화면(Auth.js Credentials)", () => {
  it("로그인에 실패하면 이유를 알리고 입력한 이메일을 남긴다", async () => {
    loginAction.mockResolvedValue({ ok: false, message: "로그인에 여러 번 실패해 10분 동안 막았습니다.", values: { email: "demo@myfirstgear.dev" } });
    render(<LoginForm next="/my" />);
    await userEvent.type(screen.getByRole("textbox", { name: /이메일/ }), "demo@myfirstgear.dev");
    await userEvent.type(screen.getByLabelText(/^비밀번호/), "wrong");
    await userEvent.click(screen.getByRole("button", { name: "로그인" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("막았습니다");
    expect(screen.getByRole("textbox", { name: /이메일/ })).toHaveValue("demo@myfirstgear.dev");
    const sent: FormData = loginAction.mock.calls[0][1];
    expect(sent.get("next")).toBe("/my");
  });

  it("데모 회원으로 둘러보기 버튼은 데모 입장 액션을 부르고, 실패하면 알린다", async () => {
    demoLoginAction.mockResolvedValue({ ok: false, message: "지금은 회원 서버에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요." });
    const { container } = render(<DemoLoginButton next="/my" />);
    expect((await axe.run(container)).violations).toEqual([]);
    await userEvent.click(screen.getByRole("button", { name: "데모 회원으로 둘러보기" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("회원 서버에 연결할 수 없습니다");
    expect(demoLoginAction).toHaveBeenCalledTimes(1);
  });
});
