// 데스크 셋업 저장소 시험
// 훅 결과를 화면에서 확인하는 도구
import { act, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
// 셋업 칸 목록
import { setupSlots } from "@mfg/catalog";
// 칸에 상품을 고르고 빼고 되돌리는 함수와 상태 훅
import { clearSetupItem, pickSetupItem, resetSetup, useSetupState } from "./setupStore";

/** 셋업 상태를 글자로 화면에 보여 주는 시험용 컴포넌트 */
function Setup() {
  const state = useSetupState();
  return <p>셋업: {JSON.stringify(state)}</p>;
}

/** 첫째·둘째 칸 */
const [first, second] = setupSlots;

// 데스크 셋업 저장
describe("데스크 셋업 저장", () => {
  // 칸마다 상품을 고르고 빼며, 처음으로 되돌린다.
  it("칸마다 상품을 고르고 빼며, 처음으로 되돌린다", () => {
    render(<Setup />);
    // 두 칸에 상품을 고르면
    act(() => {
      pickSetupItem(first.id, "p-a");
      pickSetupItem(second.id, "p-b");
    });
    // 상태에 두 칸이 담긴다.
    expect(screen.getByText(/^셋업:/)).toHaveTextContent(JSON.stringify({ [first.id]: "p-a", [second.id]: "p-b" }));
    // 한 칸을 빼면
    act(() => clearSetupItem(first.id));
    // 나머지 한 칸만 남는다.
    expect(screen.getByText(/^셋업:/)).toHaveTextContent(JSON.stringify({ [second.id]: "p-b" }));
    // 처음으로 되돌리면
    act(() => resetSetup());
    // 비어 있다.
    expect(screen.getByText(/^셋업:/)).toHaveTextContent("셋업: {}");
  });

  // 저장된 값에 모르는 칸이나 문자열이 아닌 값이 있으면 빈 셋업으로 시작한다.
  it("저장된 값에 모르는 칸이나 문자열이 아닌 값이 있으면 빈 셋업으로 시작한다", () => {
    // 모르는 칸이 든 값을 저장소에 넣어 두고
    window.localStorage.setItem("mfg:setup", JSON.stringify({ 없는칸: "p-a" }));
    // 그려 보면
    render(<Setup />);
    // 빈 셋업이다.
    expect(screen.getByText(/^셋업:/)).toHaveTextContent("셋업: {}");
  });
});
