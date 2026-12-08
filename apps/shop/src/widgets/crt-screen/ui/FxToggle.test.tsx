// 효과 토글 시험: 효과를 끄면 타임코드가 멈추는지 본다.
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { FxToggle } from "./FxToggle";
// 타임코드 표시
import { Timecode } from "./Timecode";

// 효과 토글
describe("FxToggle", () => {
  // 효과를 끄면 타임코드가 멈추고 상태가 저장된다.
  it("효과를 끄면 타임코드가 멈추고 상태가 저장된다", async () => {
    // 가짜 타이머로 시간을 빨리 감는다.
    vi.useFakeTimers({ shouldAdvanceTime: true });
    // 토글과 타임코드를 함께 그린다.
    render(
      <>
        <FxToggle />
        <span data-testid="tc">
          <Timecode />
        </span>
      </>,
    );
    // 효과 버튼은 처음에 켜져 있다(눌림 상태).
    const button = screen.getByRole("button", { name: "효과" });
    expect(button).toHaveAttribute("aria-pressed", "true");
    // 2초를 감으면
    act(() => vi.advanceTimersByTime(2000));
    // 타임코드가 00:00:02다.
    expect(screen.getByTestId("tc")).toHaveTextContent("00:00:02");

    // 버튼을 눌러 끄면
    await userEvent.click(button);
    // 눌림 상태가 꺼지고
    expect(button).toHaveAttribute("aria-pressed", "false");
    // 문서에 효과 꺼짐 표시(data-fx)가 붙고
    expect(document.documentElement.dataset.fx).toBe("off");
    // 저장소에 꺼짐이 기록된다.
    expect(window.localStorage.getItem("mfg:fx")).toBe("off");
    // 3초를 더 감아도
    act(() => vi.advanceTimersByTime(3000));
    // 타임코드는 그대로 00:00:02다.
    expect(screen.getByTestId("tc")).toHaveTextContent("00:00:02");
    // 진짜 타이머로 되돌린다.
    vi.useRealTimers();
  });
});
