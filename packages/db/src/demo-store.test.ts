// 브라우저 데모 DB 저장소 이름과 세대 번호 시험: 깨진 저장소를 버리고 새 이름으로 여는 규칙을 본다.
import { describe, expect, it } from "vitest";
// 저장소 이름과 세대 번호 함수
import { demoDataDir, nextGeneration } from "./client.demo";

/** 메모리 안 저장소(localStorage 대신) */
function memoryStore(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  };
}

describe("브라우저 데모 DB 저장소", () => {
  // 0세대는 예전 이름을 그대로 쓴다.
  it("0세대는 예전 이름 idb://mfg-demo를 쓴다", () => {
    expect(demoDataDir(0)).toBe("idb://mfg-demo");
  });

  // 세대가 올라가면 이름에 번호가 붙어 깨진 저장소와 겹치지 않는다.
  it("세대가 올라가면 번호가 붙은 새 이름을 쓴다", () => {
    expect(demoDataDir(2)).toBe("idb://mfg-demo-2");
  });

  // 저장된 세대가 없으면 1로 올리고 저장한다.
  it("저장된 세대가 없으면 1로 올려 저장한다", () => {
    const store = memoryStore();
    expect(nextGeneration(store)).toBe(1);
    expect(store.getItem("mfg-demo-generation")).toBe("1");
  });

  // 이미 2세대면 3세대가 된다.
  it("이미 저장된 세대에서 한 칸 올린다", () => {
    expect(nextGeneration(memoryStore({ "mfg-demo-generation": "2" }))).toBe(3);
  });
});
