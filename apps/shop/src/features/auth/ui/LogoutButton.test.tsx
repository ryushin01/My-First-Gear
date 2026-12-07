// 로그아웃 버튼 시험
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
// 장바구니 읽기·담기
import { addToCart, readCart } from "@/entities/cart";
// 시험 대상 버튼
import { LogoutButton } from "./AuthForms";

/** 로그아웃 액션과 저장 마무리 함수를 가짜로 바꾼다(vi.hoisted로 모킹보다 먼저 만든다). */
const { logoutAction, flushMemberSaves } = vi.hoisted(() => ({ logoutAction: vi.fn(), flushMemberSaves: vi.fn() }));
// 서버 액션 모듈 전체를 가짜로 바꾼다.
vi.mock("../api/actions", () => ({ loginAction: vi.fn(), demoLoginAction: vi.fn(), signupAction: vi.fn(), logoutAction }));
// 회원 모듈은 원래 것을 쓰되 저장 마무리 함수만 가짜로 바꾼다.
vi.mock("@/entities/member", async (importOriginal) => ({ ...(await importOriginal<object>()), flushMemberSaves }));

// 로그아웃 버튼
describe("LogoutButton", () => {
  // 남은 장바구니·견적을 저장하지 못하면 로그아웃하지 않고 이 기기의 값을 그대로 둔다.
  // 저장은 네트워크를 거쳐 늦게 끝난다. 안내 영역(role="status")은 처음부터 비어 있는 채로 있으므로 문구가 들어오기를 기다린다.
  it("남은 장바구니·견적을 저장하지 못하면 로그아웃하지 않고 이 기기의 값을 그대로 둔다", async () => {
    // 저장이 50ms 뒤 실패(false)하는 경우를 만든다.
    flushMemberSaves.mockImplementation(() => new Promise((resolve) => setTimeout(() => resolve(false), 50)));
    // 장바구니에 상품을 담고
    addToCart("p-ssd-001");
    // 버튼을 그려 눌러 보면
    render(<LogoutButton />);
    await userEvent.click(screen.getByRole("button", { name: "로그아웃" }));
    // 안내 문구가 나타나고
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("저장하지 못해 로그아웃하지 않았습니다"));
    // 로그아웃 액션은 불리지 않으며
    expect(logoutAction).not.toHaveBeenCalled();
    // 장바구니는 그대로 남아 있다.
    expect(readCart()).toEqual([{ productId: "p-ssd-001", quantity: 1 }]);
  });
});
