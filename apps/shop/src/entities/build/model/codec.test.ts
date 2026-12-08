// 견적 주소 인코딩 시험
import { describe, expect, it } from "vitest";
import { decodeBuild, encodeBuild } from "./codec";

// 견적 주소 인코딩
describe("견적 주소 인코딩", () => {
  // 부품과 조립 서비스를 주소 문자열로 주고받는다.
  it("부품과 조립 서비스를 주소 문자열로 주고받는다", () => {
    // 부품 두 개와 서비스 두 개를 가진 견적을
    const state = { parts: { cpu: "p-cpu-001", gpu: "p-gpu-001" }, services: ["svc-assembly", "svc-os"] };
    // 인코딩했다가 다시 풀면 같다.
    expect(decodeBuild(encodeBuild(state))).toEqual(state);
  });

  // 없는 상품이나 칸에 맞지 않는 상품은 버린다.
  it("없는 상품이나 칸에 맞지 않는 상품은 버린다", () => {
    // 없는 상품이 섞였거나 아무것도 못 풀면 null
    expect(decodeBuild("cpu:p-gpu-001,gpu:p-nope-999|")).toBeNull();
    // 칸에 맞지 않는 상품(GPU 칸의 CPU)만 버리고 나머지는 살린다.
    expect(decodeBuild("cpu:p-cpu-001,gpu:p-cpu-002|")).toEqual({ parts: { cpu: "p-cpu-001" }, services: [] });
  });
});
