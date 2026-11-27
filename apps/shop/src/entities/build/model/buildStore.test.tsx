import { act, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { products } from "@mfg/catalog";
import { clearPart, resetBuild, selectPart, toBuild, toggleService, useBuildState } from "./build";

function Build() {
  const state = useBuildState();
  return <p>견적: {JSON.stringify(state)}</p>;
}

const cpu = products.find((p) => p.categoryId === "cpu");

describe("PC 견적 저장", () => {
  it("칸을 고르고 빼며, 서비스를 켜고 끄고, 처음(조립 맡기기)으로 되돌린다", () => {
    render(<Build />);
    const shown = () => JSON.parse(screen.getByText(/^견적:/).textContent?.replace("견적: ", "") ?? "null");
    act(() => resetBuild());
    expect(shown()).toEqual({ parts: {}, services: ["svc-assembly"] });
    act(() => {
      selectPart("cpu", "p-cpu-001");
      selectPart("gpu", "p-gpu-001");
      toggleService("svc-os", true);
      toggleService("svc-os", true); // 두 번 켜도 한 번만
      toggleService("svc-assembly", false);
    });
    expect(shown()).toEqual({ parts: { cpu: "p-cpu-001", gpu: "p-gpu-001" }, services: ["svc-os"] });
    act(() => clearPart("gpu"));
    expect(shown().parts).toEqual({ cpu: "p-cpu-001" });
    act(() => resetBuild());
    expect(shown()).toEqual({ parts: {}, services: ["svc-assembly"] });
  });

  it("호환성 검사용 견적으로 바꾸며 카탈로그에 없는 상품은 뺀다", () => {
    if (!cpu) throw new Error("CPU 상품이 필요합니다");
    expect(toBuild({ parts: { cpu: cpu.id, gpu: "p-없음" }, services: [] }, products)).toEqual({ cpu });
  });
});
