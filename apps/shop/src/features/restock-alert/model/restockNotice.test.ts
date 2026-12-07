// 재입고 알림 수 시험: 요청 순서가 뒤바뀌어도 최신 요청 결과만 쓰는지 본다.
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { applyRestockedCount, nextRestockRequest, resetRestockedCount, useRestockedCount } from "./restockNotice";

// 재입고 알림 수
describe("재입고 알림 수", () => {
  // 가장 최근에 보낸 요청의 결과만 적는다(늦게 온 이전 요청은 버린다).
  it("가장 최근에 보낸 요청의 결과만 적는다(늦게 온 이전 요청은 버린다)", () => {
    const { result } = renderHook(() => useRestockedCount());
    // 회원 동기화가 처음 불러온다
    const first = nextRestockRequest();
    // 그사이 알림을 마쳐 다시 묻는다
    const second = nextRestockRequest();
    // 나중 요청의 결과(0)가 먼저 도착해 적히고
    act(() => applyRestockedCount(second, 0));
    // 마치기 전에 센 수가 늦게 왔다
    act(() => applyRestockedCount(first, 1));
    // 늦게 온 이전 결과(1)는 버려져 0이 유지된다.
    expect(result.current).toBe(0);
  });

  // 먼저 보낸 요청이 먼저 오면 뒤 요청의 결과로 바꾼다.
  it("먼저 보낸 요청이 먼저 오면 뒤 요청의 결과로 바꾼다", () => {
    const { result } = renderHook(() => useRestockedCount());
    const first = nextRestockRequest();
    const second = nextRestockRequest();
    // 먼저 온 첫 요청의 결과가 일단 적히고
    act(() => applyRestockedCount(first, 2));
    expect(result.current).toBe(2);
    // 뒤 요청의 결과가 오면 그 값으로 바뀐다.
    act(() => applyRestockedCount(second, 1));
    expect(result.current).toBe(1);
  });

  // 로그아웃하면 비우고, 그전에 보낸 요청의 결과는 버린다(다른 회원의 수가 남지 않게).
  it("로그아웃하면 비우고, 그전에 보낸 요청의 결과는 버린다(다른 회원의 수가 남지 않게)", () => {
    const { result } = renderHook(() => useRestockedCount());
    // 로그아웃 전에 받은 결과가 적혀 있다가
    const before = nextRestockRequest();
    act(() => applyRestockedCount(before, 3));
    const late = nextRestockRequest();
    // 로그아웃으로 비우면 0이 되고
    act(() => resetRestockedCount());
    expect(result.current).toBe(0);
    // 그 뒤에 도착한 이전 요청의 결과는 버려진다.
    act(() => applyRestockedCount(late, 3));
    expect(result.current).toBe(0);
  });
});
