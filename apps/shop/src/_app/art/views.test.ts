// 그림 구도 등록부 시험
// 구도 등록부·파일 이름 함수(서버 전용 공개 API)
import { describe, expect, it } from "vitest";
import { artViewSetOf, artViews, findArtView, splitViewFileName, viewFileName, viewModelKey, VIEW_ID_PATTERN } from "@mfg/gear-art/server";

// 그림 구도 등록부
describe("그림 구도 등록부", () => {
  // 구도 id는 소문자·숫자·하이픈(`--` 없음)만 쓴다.
  it("구도 id는 소문자·숫자·하이픈(`--` 없음)만 쓴다", () => {
    // 등록된 구도 id가 모두 규칙에 맞고
    for (const set of Object.values(artViews)) for (const view of set.views) expect(view.id).toMatch(VIEW_ID_PATTERN);
    // 올바른 예는 통과하며
    expect(["rear", "close-up", "3q"].every((id) => VIEW_ID_PATTERN.test(id))).toBe(true);
    // 잘못된 예(빈 값, 대문자, --, 앞뒤 하이픈, 밑줄, 공백)는 모두 막힌다.
    expect(["", "Rear", "a--b", "-a", "a-", "a_b", "a b"].some((id) => VIEW_ID_PATTERN.test(id))).toBe(false);
  });

  // 같은 모델에서 구도 id가 겹치지 않고 라벨이 있다.
  it("같은 모델에서 구도 id가 겹치지 않고 라벨이 있다", () => {
    for (const set of Object.values(artViews)) {
      const ids = set.views.map((v) => v.id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const view of set.views) expect(view.label.trim()).not.toBe("");
    }
  });

  // 파일 이름 ↔ (slug, 구도 id) 변환
  it("파일 이름 ↔ (slug, 구도 id) 변환", () => {
    // 이름 만들기
    expect(viewFileName("a", "rear")).toBe("a--rear");
    expect(viewModelKey("m", "rear")).toBe("m--rear");
    // 구분자가 없으면 대표 그림
    expect(splitViewFileName("a")).toEqual({ slug: "a", viewId: null });
    // 구분자로 나누고
    expect(splitViewFileName("a--rear")).toEqual({ slug: "a", viewId: "rear" });
    // slug·구도 id 안의 하이픈은 건드리지 않는다.
    expect(splitViewFileName("a-b--c-d")).toEqual({ slug: "a-b", viewId: "c-d" });
  });

  // 등록부 조회는 자기 속성만 읽는다.
  it("등록부 조회는 자기 속성만 읽는다", () => {
    // 임시 등록부로
    const registry = { m: { views: [{ id: "rear", label: "후면" }] } };
    // 등록된 모델은 찾고
    expect(artViewSetOf("m", registry)).toBe(registry.m);
    // "constructor" 같은 물려받은 이름은 찾지 않으며
    expect(artViewSetOf("constructor", registry)).toBeNull();
    // 모델이 없으면 null이다.
    expect(artViewSetOf(undefined, registry)).toBeNull();
    // 구도 하나를 찾고
    expect(findArtView("m", "rear", registry)?.label).toBe("후면");
    // 없는 구도는 null이다.
    expect(findArtView("m", "side", registry)).toBeNull();
  });
});
