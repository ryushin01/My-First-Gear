import { describe, expect, it } from "vitest";
import { artViewSetOf, artViews, findArtView, splitViewFileName, viewFileName, viewModelKey, VIEW_ID_PATTERN } from "@mfg/gear-art/server";

describe("그림 구도 등록부", () => {
  it("구도 id는 소문자·숫자·하이픈(`--` 없음)만 쓴다", () => {
    for (const set of Object.values(artViews)) for (const view of set.views) expect(view.id).toMatch(VIEW_ID_PATTERN);
    expect(["rear", "close-up", "3q"].every((id) => VIEW_ID_PATTERN.test(id))).toBe(true);
    expect(["", "Rear", "a--b", "-a", "a-", "a_b", "a b"].some((id) => VIEW_ID_PATTERN.test(id))).toBe(false);
  });

  it("같은 모델에서 구도 id가 겹치지 않고 라벨이 있다", () => {
    for (const set of Object.values(artViews)) {
      const ids = set.views.map((v) => v.id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const view of set.views) expect(view.label.trim()).not.toBe("");
    }
  });

  it("파일 이름 ↔ (slug, 구도 id) 변환", () => {
    expect(viewFileName("a", "rear")).toBe("a--rear");
    expect(viewModelKey("m", "rear")).toBe("m--rear");
    expect(splitViewFileName("a")).toEqual({ slug: "a", viewId: null });
    expect(splitViewFileName("a--rear")).toEqual({ slug: "a", viewId: "rear" });
    expect(splitViewFileName("a-b--c-d")).toEqual({ slug: "a-b", viewId: "c-d" });
  });

  it("등록부 조회는 자기 속성만 읽는다", () => {
    const registry = { m: { views: [{ id: "rear", label: "후면" }] } };
    expect(artViewSetOf("m", registry)).toBe(registry.m);
    expect(artViewSetOf("constructor", registry)).toBeNull();
    expect(artViewSetOf(undefined, registry)).toBeNull();
    expect(findArtView("m", "rear", registry)?.label).toBe("후면");
    expect(findArtView("m", "side", registry)).toBeNull();
  });
});
