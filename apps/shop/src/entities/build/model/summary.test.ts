import { describe, expect, it } from "vitest";
import { buildSlots, getService, products } from "@mfg/catalog";
import { encodeBuild } from "./codec";
import { summarizeBuild } from "./summary";

const cpu = products.find((p) => p.categoryId === "cpu");
const gpu = products.find((p) => p.categoryId === "gpu");

describe("공유 견적 요약", () => {
  it("칸 순서대로 풀고, 기본 조립을 골랐을 때만 서비스 요금을 더한다", () => {
    if (!cpu || !gpu) throw new Error("CPU·그래픽카드 상품이 필요합니다");
    const parts = { gpu: gpu.id, cpu: cpu.id };
    const withAssembly = summarizeBuild(encodeBuild({ parts, services: ["svc-assembly", "svc-os"] }), products);
    const order = buildSlots.filter((s) => s.part === "cpu" || s.part === "gpu").map((s) => s.label);
    expect(withAssembly?.rows.map((r) => r.slot)).toEqual(order);
    expect(withAssembly?.assembling).toBe(true);
    const fees = (getService("svc-assembly")?.price ?? 0) + (getService("svc-os")?.price ?? 0);
    expect(withAssembly?.total).toBe(cpu.price + gpu.price + fees);

    // 조립을 맡기지 않으면 다른 서비스도 더하지 않는다(견적 화면과 같다).
    const partsOnly = summarizeBuild(encodeBuild({ parts, services: ["svc-os"] }), products);
    expect(partsOnly?.services).toEqual([]);
    expect(partsOnly?.total).toBe(cpu.price + gpu.price);
  });

  it("읽을 수 없는 값이면 null", () => {
    expect(summarizeBuild("%%%깨진값", products)).toBeNull();
  });
});
