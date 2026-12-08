// useSubmitLock 테스트. 저장이 끝나기 전 연타가 한 번만 보내지는지 본다.
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useSubmitLock } from "./useSubmitLock";

/** 저장이 끝날 때까지 잠그고, 끝나면 푸는 일반적인 사용 예. */
function Form({ onSave }: { onSave: () => Promise<void> }) {
  const lock = useSubmitLock();
  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault();
        if (!lock.tryLock()) return;
        await onSave();
        lock.release();
      }}
    >
      <button type="submit">저장</button>
    </form>
  );
}

describe("useSubmitLock", () => {
  it("저장이 끝나기 전 연속 클릭은 한 번만 보낸다", async () => {
    // finish를 나중에 불러 "저장 완료" 시점을 테스트가 정한다. !는 "곧 값이 들어온다"는 TypeScript 표시.
    let finish!: () => void;
    const onSave = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
    render(<Form onSave={onSave} />);
    const button = screen.getByRole("button", { name: "저장" });
    // 세 번 연달아 눌러도 잠금 덕분에 onSave는 한 번만 불려야 한다.
    fireEvent.click(button);
    fireEvent.click(button);
    fireEvent.click(button);
    expect(onSave).toHaveBeenCalledTimes(1);
    // 저장을 끝낸다.
    finish();
    // onSubmit 안의 await 뒤 코드(release)가 돌 때까지 마이크로태스크를 두 번 넘긴다.
    await Promise.resolve();
    await Promise.resolve();
    // 풀린 뒤에는 다시 보낼 수 있어야 한다.
    fireEvent.click(button);
    expect(onSave).toHaveBeenCalledTimes(2);
  });
});
