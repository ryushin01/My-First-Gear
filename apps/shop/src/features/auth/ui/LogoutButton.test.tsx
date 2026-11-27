import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { addToCart, readCart } from "@/entities/cart";
import { LogoutButton } from "./AuthForms";

const { logoutAction, flushMemberSaves } = vi.hoisted(() => ({ logoutAction: vi.fn(), flushMemberSaves: vi.fn() }));
vi.mock("../api/actions", () => ({ loginAction: vi.fn(), demoLoginAction: vi.fn(), signupAction: vi.fn(), logoutAction }));
vi.mock("@/entities/member", async (importOriginal) => ({ ...(await importOriginal<object>()), flushMemberSaves }));

describe("LogoutButton", () => {
  it("남은 장바구니·견적을 저장하지 못하면 로그아웃하지 않고 이 기기의 값을 그대로 둔다", async () => {
    // 저장은 네트워크를 거쳐 늦게 끝난다. 안내 영역(role="status")은 처음부터 비어 있는 채로 있으므로 문구가 들어오기를 기다린다.
    flushMemberSaves.mockImplementation(() => new Promise((resolve) => setTimeout(() => resolve(false), 50)));
    addToCart("p-ssd-001");
    render(<LogoutButton />);
    await userEvent.click(screen.getByRole("button", { name: "로그아웃" }));
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("저장하지 못해 로그아웃하지 않았습니다"));
    expect(logoutAction).not.toHaveBeenCalled();
    expect(readCart()).toEqual([{ productId: "p-ssd-001", quantity: 1 }]);
  });
});
