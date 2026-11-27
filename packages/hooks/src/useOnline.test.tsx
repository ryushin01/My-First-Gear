import { act, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { useOnline } from "./useOnline";

function Status() {
  return <p>{useOnline() ? "연결됨" : "끊김"}</p>;
}

afterEach(() => vi.restoreAllMocks());

it("브라우저의 연결 상태를 따라가고, online·offline 이벤트에 맞춰 바뀐다", () => {
  const onLine = vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
  render(<Status />);
  expect(screen.getByText("끊김").textContent).toBe("끊김");
  onLine.mockReturnValue(true);
  act(() => void window.dispatchEvent(new Event("online")));
  expect(screen.getByText("연결됨").textContent).toBe("연결됨");
  onLine.mockReturnValue(false);
  act(() => void window.dispatchEvent(new Event("offline")));
  expect(screen.getByText("끊김").textContent).toBe("끊김");
});
