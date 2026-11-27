import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { describe, expect, it, vi } from "vitest";
import { LoginForm } from "./LoginForm";

const { loginAction, demoLoginAction } = vi.hoisted(() => ({ loginAction: vi.fn(), demoLoginAction: vi.fn() }));
vi.mock("../api/actions", () => ({ loginAction, demoLoginAction, logoutAction: vi.fn() }));

describe("어드민 로그인", () => {
  it("데모 비밀번호를 쓰는 동안 비밀번호를 알리고, 데모로 둘러보기 버튼으로 바로 들어간다", async () => {
    demoLoginAction.mockResolvedValue({ ok: false, message: "로그인에 여러 번 실패해 10분 동안 막았습니다." });
    const { container } = render(<LoginForm next="/products" hint="demo-admin" />);
    expect(screen.getByLabelText("비밀번호")).toHaveAccessibleDescription(/demo-admin/);
    expect((await axe.run(container)).violations).toEqual([]);
    await userEvent.click(screen.getByRole("button", { name: "데모로 둘러보기" }));
    expect(await screen.findByText("로그인에 여러 번 실패해 10분 동안 막았습니다.")).toBeInTheDocument();
    const sent: FormData = demoLoginAction.mock.calls[0][1];
    expect(sent.get("next")).toBe("/products");
    expect(sent.get("password")).toBeNull(); // 데모 비밀번호는 서버가 넣는다
  });

  it("운영 비밀번호를 정하면 데모 안내와 둘러보기 버튼을 보이지 않는다", () => {
    render(<LoginForm next="/" hint={null} />);
    expect(screen.getByRole("button", { name: "로그인" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "데모로 둘러보기" })).not.toBeInTheDocument();
  });
});
