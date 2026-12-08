// useOnline 테스트. navigator.onLine 값과 online·offline 이벤트를 흉내 내 화면 글자가 따라 바뀌는지 본다.
import { act, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { useOnline } from "./useOnline";

function Status() {
  return <p>{useOnline() ? "연결됨" : "끊김"}</p>;
}

afterEach(() => vi.restoreAllMocks());

it("브라우저의 연결 상태를 따라가고, online·offline 이벤트에 맞춰 바뀐다", () => {
  // getter를 가짜로 바꿔 처음에는 끊긴 상태로 만든다.
  const onLine = vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
  render(<Status />);
  expect(screen.getByText("끊김").textContent).toBe("끊김");
  // 값을 바꾼 뒤 브라우저처럼 online 이벤트를 보내면, 훅이 다시 읽어 "연결됨"이 되어야 한다.
  onLine.mockReturnValue(true);
  // act: 이벤트로 생긴 React 갱신을 마친 다음에 확인하게 한다. void는 dispatchEvent의 반환값(boolean)을 버린다는 뜻.
  act(() => void window.dispatchEvent(new Event("online")));
  expect(screen.getByText("연결됨").textContent).toBe("연결됨");
  onLine.mockReturnValue(false);
  act(() => void window.dispatchEvent(new Event("offline")));
  expect(screen.getByText("끊김").textContent).toBe("끊김");
});
