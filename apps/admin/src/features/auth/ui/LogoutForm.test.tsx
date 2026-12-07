// 로그아웃 폼 시험
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { LogoutForm } from "./LogoutForm";

/** 로그아웃 서버 액션을 가짜 함수로 바꿔 호출 횟수를 센다(vi.hoisted로 모킹보다 먼저 만든다). */
const { logoutAction } = vi.hoisted(() => ({ logoutAction: vi.fn() }));
vi.mock("../api/actions", () => ({ logoutAction }));

// 로그아웃 버튼을 누르면 로그아웃 액션을 부른다.
it("로그아웃 버튼을 누르면 로그아웃 액션을 부른다", async () => {
  render(
    <LogoutForm>
      <button type="submit">로그아웃</button>
    </LogoutForm>,
  );
  // 이름으로 버튼을 찾아 누르면
  await userEvent.click(screen.getByRole("button", { name: "로그아웃" }));
  // 액션이 한 번 불린다.
  expect(logoutAction).toHaveBeenCalledTimes(1);
});
