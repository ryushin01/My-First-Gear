// 결과를 모르는 결제 요청 보관 시험
// 상태 변화를 감싸는 act
import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
// 주문 요청 타입
import type { PlaceOrderRequest } from "@/entities/order";
// 주문 슬라이스의 공개 API는 서버 액션(회원 인증)도 내보내므로, 여기서 쓰는 결제 수단 목록만 둔다.

// 주문 모듈을 결제 수단 목록만 가진 가짜로 바꾼다.
vi.mock("@/entities/order", () => ({ paymentMethods: [{ value: "card" }, { value: "transfer" }, { value: "easy" }] }));

/** 모킹 뒤에 시험 대상을 가져온다. */
const { rememberPendingOrder, usePendingOrder } = await import("./pendingOrder");

/** 시험에 쓸 결제 요청 */
const request: PlaceOrderRequest = {
  lines: [{ itemId: "p-cpu-001", quantity: 1 }],
  buyer: { name: "김기어", phone: "010-1234-5678", email: "", address: "서울시 가상구 데모로 1", memo: "" },
  payment: "card",
  submissionId: "sub-1",
};

/** 보관 중인 요청을 화면에 보여 주는 시험용 컴포넌트 */
function Pending() {
  const pending = usePendingOrder();
  return <p>{pending ? `확인 중: ${pending.submissionId}` : "없음"}</p>;
}

// 시험이 끝날 때마다 보관한 요청과 저장소를 비운다.
afterEach(() => {
  rememberPendingOrder(null);
  window.sessionStorage.clear();
});

// 결과를 모르는 결제 요청
describe("결과를 모르는 결제 요청", () => {
  // 남기면 이 탭의 저장소에 두고 화면에 알리며, 지우면 사라진다.
  it("남기면 이 탭의 저장소에 두고 화면에 알리며, 지우면 사라진다", () => {
    render(<Pending />);
    // 처음에는 없다.
    expect(screen.getByText("없음")).toBeInTheDocument();
    // 남기면
    act(() => rememberPendingOrder(request));
    // 화면에 제출 번호가 보이고
    expect(screen.getByText("확인 중: sub-1")).toBeInTheDocument();
    // 이 탭의 임시 저장소에 요청이 그대로 들어 있다.
    expect(JSON.parse(window.sessionStorage.getItem("mfg:checkout:pending") ?? "null")).toEqual(request);
    // 지우면
    act(() => rememberPendingOrder(null));
    // 화면에서 사라지고
    expect(screen.getByText("없음")).toBeInTheDocument();
    // 저장소에서도 지워진다.
    expect(window.sessionStorage.getItem("mfg:checkout:pending")).toBeNull();
  });

  // 새로 고친 뒤에도 같은 요청을 읽고, 모양이 다른 값(빈 줄, 모르는 결제 수단, 깨진 JSON)은 버린다.
  it("새로 고친 뒤에도 같은 요청을 읽고, 모양이 다른 값(빈 줄, 모르는 결제 수단, 깨진 JSON)은 버린다", () => {
    // 저장소에 요청을 넣어 두고 그리면
    window.sessionStorage.setItem("mfg:checkout:pending", JSON.stringify({ ...request, submissionId: "sub-2" }));
    const { unmount } = render(<Pending />);
    // 그 요청을 읽는다.
    expect(screen.getByText("확인 중: sub-2")).toBeInTheDocument();
    unmount();

    // 줄이 없거나, 모르는 결제 수단이거나, 구매자 정보가 모자라거나, 깨진 JSON이면
    for (const broken of [{ ...request, lines: [] }, { ...request, payment: "cash" }, { ...request, buyer: { name: "김기어" } }, "{깨짐"]) {
      window.sessionStorage.setItem("mfg:checkout:pending", typeof broken === "string" ? broken : JSON.stringify(broken));
      // 그려 보아도
      const view = render(<Pending />);
      // 없는 것으로 본다.
      expect(screen.getByText("없음")).toBeInTheDocument();
      view.unmount();
    }
  });
});
