import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { PlaceOrderRequest } from "@/entities/order";

// 주문 슬라이스의 공개 API는 서버 액션(회원 인증)도 내보내므로, 여기서 쓰는 결제 수단 목록만 둔다.
vi.mock("@/entities/order", () => ({ paymentMethods: [{ value: "card" }, { value: "transfer" }, { value: "easy" }] }));

const { rememberPendingOrder, usePendingOrder } = await import("./pendingOrder");

const request: PlaceOrderRequest = {
  lines: [{ itemId: "p-cpu-001", quantity: 1 }],
  buyer: { name: "김기어", phone: "010-1234-5678", email: "", address: "서울시 가상구 데모로 1", memo: "" },
  payment: "card",
  submissionId: "sub-1",
};

function Pending() {
  const pending = usePendingOrder();
  return <p>{pending ? `확인 중: ${pending.submissionId}` : "없음"}</p>;
}

afterEach(() => {
  rememberPendingOrder(null);
  window.sessionStorage.clear();
});

describe("결과를 모르는 결제 요청", () => {
  it("남기면 이 탭의 저장소에 두고 화면에 알리며, 지우면 사라진다", () => {
    render(<Pending />);
    expect(screen.getByText("없음")).toBeInTheDocument();
    act(() => rememberPendingOrder(request));
    expect(screen.getByText("확인 중: sub-1")).toBeInTheDocument();
    expect(JSON.parse(window.sessionStorage.getItem("mfg:checkout:pending") ?? "null")).toEqual(request);
    act(() => rememberPendingOrder(null));
    expect(screen.getByText("없음")).toBeInTheDocument();
    expect(window.sessionStorage.getItem("mfg:checkout:pending")).toBeNull();
  });

  it("새로 고친 뒤에도 같은 요청을 읽고, 모양이 다른 값(빈 줄, 모르는 결제 수단, 깨진 JSON)은 버린다", () => {
    window.sessionStorage.setItem("mfg:checkout:pending", JSON.stringify({ ...request, submissionId: "sub-2" }));
    const { unmount } = render(<Pending />);
    expect(screen.getByText("확인 중: sub-2")).toBeInTheDocument();
    unmount();

    for (const broken of [{ ...request, lines: [] }, { ...request, payment: "cash" }, { ...request, buyer: { name: "김기어" } }, "{깨짐"]) {
      window.sessionStorage.setItem("mfg:checkout:pending", typeof broken === "string" ? broken : JSON.stringify(broken));
      const view = render(<Pending />);
      expect(screen.getByText("없음")).toBeInTheDocument();
      view.unmount();
    }
  });
});
