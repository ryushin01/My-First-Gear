// useActionFormLock 테스트. 결과가 오기 전의 두 번째 제출을 막는지, 결과가 오면 잠금이 풀리는지 본다.
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useActionFormLock } from "./useSubmitLock";

/** useActionState의 상태와 같은 모양: 아직 결과가 없으면 null, 오면 { ok }. */
type State = { ok: boolean } | null;

// 테스트마다 그린 화면을 지운다(다음 테스트에 이전 폼이 남지 않게).
afterEach(cleanup);

/** 훅을 시험하려고 만든 작은 폼. 잠금이 막으면 event.defaultPrevented가 true가 된다. */
function Form({ state, keep, onSubmit }: { state: State; keep?: boolean; onSubmit: () => void }) {
  const guard = useActionFormLock(state, keep);
  return (
    <form
      aria-label="주문"
      // 잠금 검사 → 막히지 않았으면 onSubmit을 부른다. 실제 제출(페이지 이동)은 테스트에서 하지 않도록 마지막에 막는다.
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
  // 결과가 오기 전(state가 null)에는 두 번 눌러도 한 번만 보내야 한다.
  it("결과가 오기 전 두 번째 제출은 막고, 실패 결과가 오면 다시 보낼 수 있다", () => {
    const onSubmit = vi.fn();
    const { rerender } = render(<Form state={null} onSubmit={onSubmit} />);
    const button = screen.getByRole("button", { name: "보내기" });
    // fireEvent.click은 클릭 이벤트를 바로 보낸다. 상태가 다음 렌더에야 바뀌는 문제를 재현하려고 연달아 누른다.
    fireEvent.click(button);
    fireEvent.click(button);
    expect(onSubmit).toHaveBeenCalledTimes(1);
    // 실패 결과가 오면(rerender로 새 상태를 넘김) 잠금이 풀려 다시 보낼 수 있어야 한다.
    rerender(<Form state={{ ok: false }} onSubmit={onSubmit} />);
    fireEvent.click(button);
    expect(onSubmit).toHaveBeenCalledTimes(2);
  });

  // 로그인처럼 성공하면 다른 화면으로 떠나는 폼은, 성공 뒤에 또 눌러도 다시 보내지 않아야 한다.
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
