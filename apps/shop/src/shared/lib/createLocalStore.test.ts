// 로컬 저장소 만들기 시험
import { afterEach, describe, expect, it } from "vitest";
import { createLocalStore, parseStringList } from "./createLocalStore";

/** 객체 모양인지 확인하는 정리 함수(시험용) */
const parseRecord = (value: unknown) =>
  typeof value === "object" && value !== null && !Array.isArray(value) ? (value as Record<string, string>) : null;

// 로컬 저장소 만들기
describe("createLocalStore", () => {
  // 시험마다 저장소를 비운다.
  afterEach(() => window.localStorage.clear());

  // 저장된 값을 읽고 쓴다.
  it("저장된 값을 읽고 쓴다", () => {
    // 저장소에 값을 넣어 두고
    window.localStorage.setItem("t:ok", JSON.stringify({ a: "1" }));
    // 저장소 도구를 만들면
    const store = createLocalStore<Record<string, string>>("t:ok", {}, parseRecord);
    // 그 값을 읽는다.
    expect(store.get()).toEqual({ a: "1" });
    // 함수로 값을 바꾸면
    store.set((prev) => ({ ...prev, b: "2" }));
    // 저장소에 바뀐 값이 들어간다.
    expect(JSON.parse(window.localStorage.getItem("t:ok")!)).toEqual({ a: "1", b: "2" });
  });

  // 모양이 다른 값(%s)은 초기값으로 바꾼다.
  it.each([["null"], ['"text"'], ["[1,2]"], ["{broken"]])("모양이 다른 값(%s)은 초기값으로 바꾼다", (raw) => {
    // null, 문자열, 배열, 깨진 JSON을 넣어도
    window.localStorage.setItem("t:bad", raw);
    const store = createLocalStore<Record<string, string>>("t:bad", {}, parseRecord);
    // 초기값(빈 객체)으로 읽힌다.
    expect(store.get()).toEqual({});
  });

  // 다른 탭에서 바뀌어 다시 읽을 때도 깨진 값은 초기값으로 바꾼다.
  it("다른 탭에서 바뀌어 다시 읽을 때도 깨진 값은 초기값으로 바꾼다", () => {
    window.localStorage.setItem("t:tab", JSON.stringify(["a"]));
    const store = createLocalStore<string[]>("t:tab", [], parseStringList);
    // 구독을 시작하고
    const off = store.subscribe(() => undefined);
    // 처음 값은 저장된 값이다.
    expect(store.get()).toEqual(["a"]);
    // 다른 탭에서 깨진 값이 저장된 것처럼 하고 storage 이벤트를 보내면
    window.localStorage.setItem("t:tab", "{}");
    window.dispatchEvent(new StorageEvent("storage", { key: "t:tab" }));
    // 초기값으로 돌아간다.
    expect(store.get()).toEqual([]);
    // 구독을 해제한다.
    off();
  });

  // 다른 탭이 저장소를 통째로 비우면(localStorage.clear) storage 이벤트의 key가 null이다. 이때도 다시 읽어야 한다.
  it("다른 탭에서 저장소를 통째로 비우면 초기값으로 돌아가고 구독자에게 알린다", () => {
    window.localStorage.setItem("t:clear", JSON.stringify(["a"]));
    const store = createLocalStore<string[]>("t:clear", [], parseStringList);
    let notified = 0;
    const off = store.subscribe(() => {
      notified += 1;
    });
    expect(store.get()).toEqual(["a"]);
    // 다른 탭의 clear()를 흉내 낸다: 값이 모두 지워지고 key 없는 storage 이벤트가 온다.
    window.localStorage.clear();
    window.dispatchEvent(new StorageEvent("storage", { key: null }));
    expect(notified).toBe(1);
    expect(store.get()).toEqual([]);
    off();
  });

  // 다른 키가 바뀐 것은 이 스토어와 상관없다.
  it("다른 키가 바뀐 storage 이벤트는 무시한다", () => {
    const store = createLocalStore<string[]>("t:other", [], parseStringList);
    let notified = 0;
    const off = store.subscribe(() => {
      notified += 1;
    });
    window.dispatchEvent(new StorageEvent("storage", { key: "t:someone-else" }));
    expect(notified).toBe(0);
    off();
  });
});

// 문자열 목록 정리 함수
describe("parseStringList", () => {
  // 배열이 아니면 null, 문자열이 아닌 항목은 뺀다.
  it("배열이 아니면 null, 문자열이 아닌 항목은 뺀다", () => {
    expect(parseStringList({})).toBeNull();
    expect(parseStringList("x")).toBeNull();
    expect(parseStringList(["a", 1, null, "b"])).toEqual(["a", "b"]);
  });
});
