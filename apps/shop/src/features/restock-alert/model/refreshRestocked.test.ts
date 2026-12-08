// 재입고 알림 수 다시 받기 시험
// 훅 시험 도구
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { refreshRestockedCount } from "./refreshRestocked";
import { useRestockedCount } from "./restockNotice";

/** 서버 액션을 가짜 함수로 바꾼다. */
const { getRestockedCountAction } = vi.hoisted(() => ({ getRestockedCountAction: vi.fn() }));
vi.mock("../api/actions", () => ({ getRestockedCountAction }));

// 재입고 알림 수 다시 받기
describe("재입고 알림 수 다시 받기", () => {
  // 서버가 센 수로 바꾸고, 받지 못하면 그대로 둔다.
  it("서버가 센 수로 바꾸고, 받지 못하면 그대로 둔다", async () => {
    // 수를 읽는 훅을 그려 두고
    const { result } = renderHook(() => useRestockedCount());
    // 서버가 2를 돌려주면
    getRestockedCountAction.mockResolvedValueOnce(2);
    await act(() => refreshRestockedCount());
    // 값이 2로 바뀐다.
    expect(result.current).toBe(2);
    // 연결이 끊겨 실패하면
    getRestockedCountAction.mockRejectedValueOnce(new Error("offline"));
    await act(() => refreshRestockedCount());
    // 값은 그대로 2다.
    expect(result.current).toBe(2);
    // 로그인하지 않아 null이 오면(숫자가 아니면)
    getRestockedCountAction.mockResolvedValueOnce(null);
    await act(() => refreshRestockedCount());
    // 값은 그대로 2다.
    expect(result.current).toBe(2);
  });
});
