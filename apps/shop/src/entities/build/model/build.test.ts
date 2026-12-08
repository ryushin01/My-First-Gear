// 저장된 견적 정리와 견적 비교 시험
import { describe, expect, it } from "vitest";
import { parseBuildState, sameBuild } from "./build";

// 저장된 견적 정리
describe("저장된 견적 정리", () => {
  // 객체가 아니면 빈 견적으로 시작한다.
  it("객체가 아니면 빈 견적으로 시작한다", () => {
    // null·배열·문자열은 모두 null로 정리한다.
    expect(parseBuildState(null)).toBeNull();
    expect(parseBuildState([])).toBeNull();
    expect(parseBuildState("cpu")).toBeNull();
  });

  // 모르는 칸과 문자열이 아닌 값은 빼고, 서비스가 배열이 아니면 기본 조립으로 둔다.
  it("모르는 칸과 문자열이 아닌 값은 빼고, 서비스가 배열이 아니면 기본 조립으로 둔다", () => {
    // 모르는 칸(fan)과 숫자 값, 문자열이 아닌 서비스는 빠진다.
    expect(parseBuildState({ parts: { cpu: "p-cpu-001", gpu: 3, fan: "p-x" }, services: ["svc-os", 1] })).toEqual({
      parts: { cpu: "p-cpu-001" },
      services: ["svc-os"],
    });
    // 부품이 비어 있고 서비스 값이 없으면 기본 조립만 남긴다.
    expect(parseBuildState({ parts: null })).toEqual({ parts: {}, services: ["svc-assembly"] });
  });
});

// 견적 비교
describe("견적 비교", () => {
  // 칸을 고른 순서와 서비스 순서가 달라도 같은 견적으로 본다.
  it("칸을 고른 순서와 서비스 순서가 달라도 같은 견적으로 본다", () => {
    const a = { parts: { cpu: "p-cpu-001", gpu: "p-gpu-001" }, services: ["svc-assembly", "svc-os"] };
    const b = { parts: { gpu: "p-gpu-001", cpu: "p-cpu-001" }, services: ["svc-os", "svc-assembly"] };
    expect(sameBuild(a, b)).toBe(true);
  });

  // 부품이나 서비스가 하나라도 다르면 다른 견적이다.
  it("부품이나 서비스가 하나라도 다르면 다른 견적이다", () => {
    const a = { parts: { cpu: "p-cpu-001" }, services: ["svc-assembly"] };
    // 상품이 다르거나
    expect(sameBuild(a, { parts: { cpu: "p-cpu-002" }, services: ["svc-assembly"] })).toBe(false);
    // 칸이 더 있거나
    expect(sameBuild(a, { parts: { cpu: "p-cpu-001", gpu: "p-gpu-001" }, services: ["svc-assembly"] })).toBe(false);
    // 서비스가 다르면 다른 견적이다.
    expect(sameBuild(a, { parts: { cpu: "p-cpu-001" }, services: [] })).toBe(false);
  });
});
