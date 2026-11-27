import { act, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { setupSlots } from "@mfg/catalog";
import { clearSetupItem, pickSetupItem, resetSetup, useSetupState } from "./setupStore";

function Setup() {
  const state = useSetupState();
  return <p>셋업: {JSON.stringify(state)}</p>;
}

const [first, second] = setupSlots;

describe("데스크 셋업 저장", () => {
  it("칸마다 상품을 고르고 빼며, 처음으로 되돌린다", () => {
    render(<Setup />);
    act(() => {
      pickSetupItem(first.id, "p-a");
      pickSetupItem(second.id, "p-b");
    });
    expect(screen.getByText(/^셋업:/)).toHaveTextContent(JSON.stringify({ [first.id]: "p-a", [second.id]: "p-b" }));
    act(() => clearSetupItem(first.id));
    expect(screen.getByText(/^셋업:/)).toHaveTextContent(JSON.stringify({ [second.id]: "p-b" }));
    act(() => resetSetup());
    expect(screen.getByText(/^셋업:/)).toHaveTextContent("셋업: {}");
  });

  it("저장된 값에 모르는 칸이나 문자열이 아닌 값이 있으면 빈 셋업으로 시작한다", () => {
    window.localStorage.setItem("mfg:setup", JSON.stringify({ 없는칸: "p-a" }));
    render(<Setup />);
    expect(screen.getByText(/^셋업:/)).toHaveTextContent("셋업: {}");
  });
});
