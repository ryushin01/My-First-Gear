// PC 견적 저장소 시험
import { act, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { products } from "@mfg/catalog";
import { clearPart, resetBuild, selectPart, toBuild, toggleService, useBuildState } from "./build";

/** 견적 상태를 글자로 보여 주는 시험용 컴포넌트 */
function Build() {
  const state = useBuildState();
  return <p>견적: {JSON.stringify(state)}</p>;
}

/** 시험에 쓸 CPU 상품 */
const cpu = products.find((p) => p.categoryId === "cpu");

// PC 견적 저장
describe("PC 견적 저장", () => {
  // 칸을 고르고 빼며, 서비스를 켜고 끄고, 처음(조립 맡기기)으로 되돌린다.
  it("칸을 고르고 빼며, 서비스를 켜고 끄고, 처음(조립 맡기기)으로 되돌린다", () => {
    render(<Build />);
    // 화면에 보이는 견적을 객체로 읽는 도우미
    const shown = () => JSON.parse(screen.getByText(/^견적:/).textContent?.replace("견적: ", "") ?? "null");
    // 처음으로 되돌리면 부품은 없고 조립 서비스만 켜져 있다.
    act(() => resetBuild());
    expect(shown()).toEqual({ parts: {}, services: ["svc-assembly"] });
    // CPU·그래픽카드를 고르고
    act(() => {
      selectPart("cpu", "p-cpu-001");
      selectPart("gpu", "p-gpu-001");
      // OS 서비스를 켜고
      toggleService("svc-os", true);
      // 두 번 켜도 한 번만
      toggleService("svc-os", true);
      // 조립 서비스를 끈다.
      toggleService("svc-assembly", false);
    });
    // 견적에 두 부품과 OS 서비스만 남는다.
    expect(shown()).toEqual({ parts: { cpu: "p-cpu-001", gpu: "p-gpu-001" }, services: ["svc-os"] });
    // 그래픽카드 칸을 비우면
    act(() => clearPart("gpu"));
    // CPU만 남는다.
    expect(shown().parts).toEqual({ cpu: "p-cpu-001" });
    // 다시 처음으로 되돌린다.
    act(() => resetBuild());
    expect(shown()).toEqual({ parts: {}, services: ["svc-assembly"] });
  });

  // 호환성 검사용 견적으로 바꾸며 카탈로그에 없는 상품은 뺀다.
  it("호환성 검사용 견적으로 바꾸며 카탈로그에 없는 상품은 뺀다", () => {
    if (!cpu) throw new Error("CPU 상품이 필요합니다");
    expect(toBuild({ parts: { cpu: cpu.id, gpu: "p-없음" }, services: [] }, products)).toEqual({ cpu });
  });
});
