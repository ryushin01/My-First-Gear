// 어드민 로그인 폼 시험(접근성 검사 포함)
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
// 접근성 자동 검사 도구(axe)
import axe from "axe-core";
import { describe, expect, it, vi } from "vitest";
import { LoginForm } from "./LoginForm";

/** 로그인·데모 로그인 서버 액션을 가짜 함수로 바꾼다. */
const { loginAction, demoLoginAction } = vi.hoisted(() => ({ loginAction: vi.fn(), demoLoginAction: vi.fn() }));
// 폼이 가져오는 액션 모듈 전체를 가짜로 대신한다.
vi.mock("../api/actions", () => ({ loginAction, demoLoginAction, logoutAction: vi.fn() }));

describe("어드민 로그인", () => {
  // 데모 비밀번호를 쓰는 동안 비밀번호를 알리고, 데모로 둘러보기 버튼으로 바로 들어간다.
  it("데모 비밀번호를 쓰는 동안 비밀번호를 알리고, 데모로 둘러보기 버튼으로 바로 들어간다", async () => {
    // 데모 로그인이 실패(10분 차단)하는 경우를 흉내 낸다.
    demoLoginAction.mockResolvedValue({ ok: false, message: "로그인에 여러 번 실패해 10분 동안 막았습니다." });
    // 로그인 뒤 갈 곳(next)과 비밀번호 안내(hint)를 넘겨 그린다.
    const { container } = render(<LoginForm next="/products" hint="demo-admin" />);
    // 비밀번호 입력칸의 접근성 설명에 데모 비밀번호가 들어 있다.
    expect(screen.getByLabelText("비밀번호")).toHaveAccessibleDescription(/demo-admin/);
    // 공개 데모에는 매일 초기화가 없으므로 그렇게 안내하지 않는다.
    expect(screen.getByText(/데모 관리자로 들어갑니다/)).toHaveTextContent("바꾼 내용은 이 브라우저에만 남습니다");
    // 접근성 위반이 하나도 없다.
    expect((await axe.run(container)).violations).toEqual([]);
    // "데모로 둘러보기"를 누르면
    await userEvent.click(screen.getByRole("button", { name: "데모로 둘러보기" }));
    // 실패 안내가 화면에 나온다.
    expect(await screen.findByText("로그인에 여러 번 실패해 10분 동안 막았습니다.")).toBeInTheDocument();
    // 액션이 받은 폼 값에서
    const sent: FormData = demoLoginAction.mock.calls[0][1];
    // 로그인 뒤 갈 곳은 그대로 담겨 있고
    expect(sent.get("next")).toBe("/products");
    // 데모 비밀번호는 서버가 넣는다(폼은 보내지 않는다).
    expect(sent.get("password")).toBeNull();
  });

  // 운영 비밀번호를 정하면 데모 안내와 둘러보기 버튼을 보이지 않는다.
  it("운영 비밀번호를 정하면 데모 안내와 둘러보기 버튼을 보이지 않는다", () => {
    // 안내(hint)가 없으면
    render(<LoginForm next="/" hint={null} />);
    // 일반 로그인 버튼만 있고
    expect(screen.getByRole("button", { name: "로그인" })).toBeInTheDocument();
    // 둘러보기 버튼은 없다.
    expect(screen.queryByRole("button", { name: "데모로 둘러보기" })).not.toBeInTheDocument();
  });
});
