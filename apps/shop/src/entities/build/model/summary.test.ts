// 공유 견적 요약 시험
import { describe, expect, it } from "vitest";
import { buildSlots, getService, products } from "@mfg/catalog";
import { encodeBuild } from "./codec";
import { summarizeBuild } from "./summary";

/** 시험에 쓸 CPU·그래픽카드 상품(카탈로그의 첫 번째 것) */
const cpu = products.find((p) => p.categoryId === "cpu");
const gpu = products.find((p) => p.categoryId === "gpu");

// 공유 견적 요약
describe("공유 견적 요약", () => {
  // 칸 순서대로 풀고, 기본 조립을 골랐을 때만 서비스 요금을 더한다.
  it("칸 순서대로 풀고, 기본 조립을 골랐을 때만 서비스 요금을 더한다", () => {
    // 상품이 없으면 시험을 시작하지 않는다.
    if (!cpu || !gpu) throw new Error("CPU·그래픽카드 상품이 필요합니다");
    // 그래픽카드를 먼저 적어도
    const parts = { gpu: gpu.id, cpu: cpu.id };
    // 기본 조립과 OS 서비스를 골라 요약하면
    const withAssembly = summarizeBuild(encodeBuild({ parts, services: ["svc-assembly", "svc-os"] }), products);
    // 결과는 견적 칸 순서(CPU, 그래픽카드)로 나오고
    const order = buildSlots.filter((s) => s.part === "cpu" || s.part === "gpu").map((s) => s.label);
    expect(withAssembly?.rows.map((r) => r.slot)).toEqual(order);
    // 조립 중으로 표시되며
    expect(withAssembly?.assembling).toBe(true);
    // 총액에 두 서비스 요금이 더해진다.
    const fees = (getService("svc-assembly")?.price ?? 0) + (getService("svc-os")?.price ?? 0);
    expect(withAssembly?.total).toBe(cpu.price + gpu.price + fees);

    // 조립을 맡기지 않으면 다른 서비스도 더하지 않는다(견적 화면과 같다).
    // OS 서비스만 골랐을 때
    const partsOnly = summarizeBuild(encodeBuild({ parts, services: ["svc-os"] }), products);
    // 서비스가 비고
    expect(partsOnly?.services).toEqual([]);
    // 총액은 부품 가격뿐이다.
    expect(partsOnly?.total).toBe(cpu.price + gpu.price);
  });

  // 읽을 수 없는 값이면 null
  it("읽을 수 없는 값이면 null", () => {
    expect(summarizeBuild("%%%깨진값", products)).toBeNull();
  });
});
