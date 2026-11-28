import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { describe, expect, it } from "vitest";
import { ArtViewer } from "./ArtViewer";

describe("상품 그림 앞면/후면 전환", () => {
  it("후면 그림이 없는 상품에는 전환 버튼이 나오지 않는다", () => {
    render(<ArtViewer slug="bang-olufsen-a8" name="뱅앤올룹슨 A8" rear={false} />);
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByRole("img", { name: "뱅앤올룹슨 A8 그림" })).toHaveAttribute("src", "/art/bang-olufsen-a8.svg");
  });

  it("후면 그림이 있으면 앞면이 먼저 눌려 있고, 후면을 누르면 그림과 안내가 바뀐다", async () => {
    const user = userEvent.setup();
    render(<ArtViewer slug="phoenix-keyboard" name="피닉스 키보드" rear />);
    const front = screen.getByRole("button", { name: "앞면" });
    const rear = screen.getByRole("button", { name: "후면" });
    expect(front).toHaveAttribute("aria-pressed", "true");
    expect(rear).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("img", { name: "피닉스 키보드 그림" })).toHaveAttribute("src", "/art/phoenix-keyboard.svg");

    await user.click(rear);
    expect(rear).toHaveAttribute("aria-pressed", "true");
    expect(front).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("img", { name: "피닉스 키보드 후면 그림" })).toHaveAttribute("src", "/art/phoenix-keyboard-rear.svg");
    expect(screen.getByRole("status")).toHaveTextContent("후면 그림을 보여 줍니다.");

    await user.click(front);
    expect(front).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("status")).toHaveTextContent("앞면 그림을 보여 줍니다.");
  });

  it("키보드(Tab, Enter)로 후면으로 바꿀 수 있다", async () => {
    const user = userEvent.setup();
    render(<ArtViewer slug="phoenix-keyboard" name="피닉스 키보드" rear />);
    await user.tab();
    expect(screen.getByRole("button", { name: "앞면" })).toHaveFocus();
    await user.tab();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("button", { name: "후면" })).toHaveAttribute("aria-pressed", "true");
  });

  it("접근성 검사(axe)를 통과한다", async () => {
    const { container } = render(<ArtViewer slug="phoenix-keyboard" name="피닉스 키보드" rear />);
    const results = await axe.run(container, { rules: { "color-contrast": { enabled: false } } });
    expect(results.violations).toEqual([]);
  });
});
