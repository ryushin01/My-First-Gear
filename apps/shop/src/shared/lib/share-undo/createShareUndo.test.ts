// 공유 값 되돌리기 시험
import { afterEach, describe, expect, it } from "vitest";
import { createLocalStore, parseStringList } from "../createLocalStore";
import { createShareUndo } from "./createShareUndo";

// 공유 값 되돌리기
describe("createShareUndo", () => {
  // 시험마다 저장소를 비운다.
  afterEach(() => window.localStorage.clear());

  // 문자열 목록 저장소와 되돌리기 도구를 만든다.
  const setup = () => {
    const store = createLocalStore<string[]>("t:list", [], parseStringList);
    // 이전 값은 "t:list:previous"에 남기고, 비어 있는지·같은지를 판단하는 함수를 준다.
    const share = createShareUndo(store, "t:list:previous", {
      parse: parseStringList,
      isEmpty: (value) => value.length === 0,
      same: (a, b) => a.join() === b.join(),
    });
    return { store, share };
  };

  // 공유 값으로 바꾸고 고르던 값을 남겨 되돌린다.
  it("공유 값으로 바꾸고 고르던 값을 남겨 되돌린다", () => {
    const { store, share } = setup();
    // 고르던 값이 있는 상태에서
    store.set(["mine"]);
    // 공유 값을 적용하면
    share.apply(["shared"]);
    // 저장소는 공유 값이 된다.
    expect(store.get()).toEqual(["shared"]);
    // 되돌리면
    share.restore();
    // 고르던 값으로 돌아오고
    expect(store.get()).toEqual(["mine"]);
    // 남겨 둔 이전 값은 비워진다.
    expect(window.localStorage.getItem("t:list:previous")).toBe("null");
  });

  // 고르던 값이 비어 있거나 공유 값과 같으면 남기지 않는다.
  it("고르던 값이 비어 있거나 공유 값과 같으면 남기지 않는다", () => {
    const { store, share } = setup();
    // 비어 있는 상태에서 적용하면
    share.apply(["shared"]);
    // 이전 값은 남지 않고
    expect(window.localStorage.getItem("t:list:previous")).toBe("null");
    // 같은 값을 다시 적용해도
    share.apply(["shared"]);
    // 값은 그대로다.
    expect(store.get()).toEqual(["shared"]);
  });
});
