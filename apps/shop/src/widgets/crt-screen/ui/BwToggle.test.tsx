// 흑백 모드 토글 시험
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { BwToggle } from "./BwToggle";

// 흑백 토글
describe("BwToggle", () => {
  // 누르면 aria-pressed와 흑백 모드가 바뀌고 저장된다.
  it("누르면 aria-pressed와 흑백 모드가 바뀌고 저장된다", async () => {
    render(<BwToggle />);
    // 이름 "B&W"로 버튼을 찾는다.
    const button = screen.getByRole("button", { name: "B&W" });
    // 처음에는 꺼져 있다.
    expect(button).toHaveAttribute("aria-pressed", "false");
    // 누르면
    await userEvent.click(button);
    // 눌린 상태가 되고
    expect(button).toHaveAttribute("aria-pressed", "true");
    // 문서에 흑백 표시(data-bw)가 붙으며
    expect(document.documentElement.dataset.bw).toBe("on");
    // 저장소에 켜짐이 기록된다.
    expect(window.localStorage.getItem("mfg:bw")).toBe("on");
  });
});
