import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useActionFormLock } from "./useSubmitLock";

type State = { ok: boolean } | null;

afterEach(cleanup);

function Form({ state, keep, onSubmit }: { state: State; keep?: boolean; onSubmit: () => void }) {
  const guard = useActionFormLock(state, keep);
  return (
    <form
      aria-label="주문"
      onSubmit={(event) => {
        guard(event);
        if (!event.defaultPrevented) onSubmit();
        event.preventDefault();
      }}
    >
      <button type="submit">보내기</button>
    </form>
  );
}

describe("useActionFormLock", () => {
  it("결과가 오기 전 두 번째 제출은 막고, 실패 결과가 오면 다시 보낼 수 있다", () => {
    const onSubmit = vi.fn();
    const { rerender } = render(<Form state={null} onSubmit={onSubmit} />);
    const button = screen.getByRole("button", { name: "보내기" });
    fireEvent.click(button);
    fireEvent.click(button);
    expect(onSubmit).toHaveBeenCalledTimes(1);
    rerender(<Form state={{ ok: false }} onSubmit={onSubmit} />);
    fireEvent.click(button);
    expect(onSubmit).toHaveBeenCalledTimes(2);
  });

  it("성공 뒤 화면을 떠나는 폼(keepLockedOnSuccess)은 성공해도 잠금을 유지한다", () => {
    const onSubmit = vi.fn();
    const { rerender } = render(<Form state={null} keep onSubmit={onSubmit} />);
    const button = screen.getByRole("button", { name: "보내기" });
    fireEvent.click(button);
    rerender(<Form state={{ ok: true }} keep onSubmit={onSubmit} />);
    fireEvent.click(button);
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });
});
