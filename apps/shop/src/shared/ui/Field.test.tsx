// 입력 칸과 오류 요약 시험
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { ErrorSummary, TextField } from "./Field";

// 입력 칸
describe("TextField", () => {
  // 레이블, 도움말, 오류를 입력 칸과 연결한다.
  it("레이블, 도움말, 오류를 입력 칸과 연결한다", () => {
    render(<TextField id="email" label="이메일" hint="주문 안내용" error="형식이 아닙니다" required />);
    // 레이블 이름으로 입력 칸을 찾아
    const input = screen.getByRole("textbox", { name: "이메일" });
    // name이 id와 같고
    expect(input).toHaveAttribute("name", "email");
    // 필수이며
    expect(input).toBeRequired();
    // 오류가 있어 aria-invalid가 켜지고
    expect(input).toHaveAttribute("aria-invalid", "true");
    // 접근성 설명이 도움말과 오류를 함께 읽는다.
    expect(input).toHaveAccessibleDescription("주문 안내용 형식이 아닙니다");
  });

  // 같은 이름의 칸이 두 개 있어도 id가 겹치지 않는다 (숨겨 둔 이전 화면 대비)
  it("같은 이름의 칸이 두 개 있어도 id가 겹치지 않는다 (숨겨 둔 이전 화면 대비)", () => {
    // 같은 id를 준 칸 두 개를 그려도
    render(
      <>
        <TextField id="email" label="첫 번째" />
        <TextField id="email" label="두 번째" />
      </>,
    );
    // 실제 id는 서로 다르고
    const [a, b] = screen.getAllByRole("textbox");
    expect(a.id).not.toBe(b.id);
    // 레이블은 자기 칸과 연결된다.
    expect(screen.getByLabelText(/^두 번째/)).toBe(b);
  });
});

// 오류 요약
describe("ErrorSummary", () => {
  // 오류 링크를 누르면 같은 폼의 칸으로 초점이 간다.
  it("오류 링크를 누르면 같은 폼의 칸으로 초점이 간다", async () => {
    // 오류 요약과 칸이 있는 폼을 그린다.
    render(
      <form>
        <ErrorSummary titleId="t" errors={{ phone: "휴대폰 번호를 입력해 주세요." }} />
        <TextField id="phone" label="휴대폰 번호" />
      </form>,
    );
    // 요약은 알림(alert)으로 건수를 알리고
    expect(screen.getByRole("alert")).toHaveTextContent("입력 내용을 확인해 주세요. (1건)");
    // 오류 링크를 누르면
    await userEvent.click(screen.getByRole("link", { name: "휴대폰 번호를 입력해 주세요." }));
    // 그 입력 칸으로 초점이 옮겨진다.
    expect(screen.getByRole("textbox", { name: /^휴대폰 번호/ })).toHaveFocus();
  });
});
