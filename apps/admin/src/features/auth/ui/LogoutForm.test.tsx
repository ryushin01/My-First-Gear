import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { LogoutForm } from "./LogoutForm";

const { logoutAction } = vi.hoisted(() => ({ logoutAction: vi.fn() }));
vi.mock("../api/actions", () => ({ logoutAction }));

it("로그아웃 버튼을 누르면 로그아웃 액션을 부른다", async () => {
  render(
    <LogoutForm>
      <button type="submit">로그아웃</button>
    </LogoutForm>,
  );
  await userEvent.click(screen.getByRole("button", { name: "로그아웃" }));
  expect(logoutAction).toHaveBeenCalledTimes(1);
});
