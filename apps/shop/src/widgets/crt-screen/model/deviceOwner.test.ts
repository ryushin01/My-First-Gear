// 기기 값의 주인 표식 시험
import { afterEach, describe, expect, it, vi } from "vitest";

/** 모듈 안의 값이 시험마다 섞이지 않게 모듈을 새로 읽는다. */
async function load() {
  vi.resetModules();
  return import("./deviceOwner");
}

// 기기 값의 주인 표식
describe("기기 값의 주인 표식", () => {
  // 시험이 끝나면 가짜를 되돌리고 저장소를 비운다.
  afterEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  // 저장소에 적고 읽는다.
  it("저장소에 적고 읽는다", async () => {
    const { readDeviceOwner, writeDeviceOwner } = await load();
    // 처음에는 손님(null)이고
    expect(readDeviceOwner()).toBeNull();
    // 적으면
    writeDeviceOwner("tag-a");
    // 저장소에 그 값이 들어가며
    expect(window.localStorage.getItem("mfg:member-owner")).toBe("tag-a");
    // 읽으면 그 값이다.
    expect(readDeviceOwner()).toBe("tag-a");
    // null로 적으면 지워서
    writeDeviceOwner(null);
    // 다시 손님이다.
    expect(readDeviceOwner()).toBeNull();
  });

  // 저장소를 쓸 수 없으면 손님(null)으로 보지 않고 이 탭에서 마지막으로 적은 값을 쓴다.
  it("저장소를 쓸 수 없으면 손님(null)으로 보지 않고 이 탭에서 마지막으로 적은 값을 쓴다", async () => {
    const { readDeviceOwner, writeDeviceOwner } = await load();
    // 저장소 쓰기가 용량 초과로 실패하게 한 뒤
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("QuotaExceededError");
    });
    // 값을 적어도
    writeDeviceOwner("tag-a");
    // 읽으면 마지막으로 적은 값이다.
    expect(readDeviceOwner()).toBe("tag-a");
  });

  // 읽기가 막혀도 마지막으로 적은 값을 쓴다.
  it("읽기가 막혀도 마지막으로 적은 값을 쓴다", async () => {
    const { readDeviceOwner, writeDeviceOwner } = await load();
    writeDeviceOwner("tag-a");
    // 저장소 읽기가 보안 오류로 실패해도
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("SecurityError");
    });
    // 마지막으로 적은 값을 쓴다.
    expect(readDeviceOwner()).toBe("tag-a");
  });
});
