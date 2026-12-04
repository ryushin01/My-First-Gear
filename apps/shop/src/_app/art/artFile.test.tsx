import { describe, expect, it } from "vitest";
import { products } from "@mfg/catalog";
import { artViews, VIEW_SEPARATOR, models, type ArtViewSet } from "@mfg/gear-art/server";
import { GET, generateStaticParams, productArtSvg } from "./artFile";

const request = (file: string) => GET(new Request(`http://x/art/${file}`), { params: Promise.resolve({ file }) });

type Registry = Readonly<Record<string, ArtViewSet>>;

/**
 * 그림 모델 키와 구도 등록부의 어긋남을 문장으로 돌려준다(빈 목록이면 정상).
 * - 구도 모델(키에 `--` 포함)은 대표 모델이 상품에 쓰이고 등록부에 그 구도가 있어야 한다.
 * - 등록부의 구도는 모델이 있어야 하고, 등록부의 대표 모델은 상품이 써야 한다.
 * - 구도 아닌 모델은 상품이 써야 한다.
 */
function modelProblems(keys: string[], used: Set<string | undefined>, registry: Registry): string[] {
  const problems: string[] = [];
  for (const key of keys) {
    const at = key.lastIndexOf(VIEW_SEPARATOR);
    if (at < 0) {
      if (!used.has(key)) problems.push(`쓰이지 않는 모델: ${key}`);
      continue;
    }
    const base = key.slice(0, at);
    const id = key.slice(at + VIEW_SEPARATOR.length);
    if (!keys.includes(base) || !used.has(base)) problems.push(`대표 모델이 없거나 쓰이지 않는 구도: ${key}`);
    else if (!registry[base]?.views.some((view) => view.id === id)) problems.push(`등록부에 없는 구도: ${key}`);
  }
  for (const [base, set] of Object.entries(registry)) {
    if (!used.has(base)) problems.push(`상품이 쓰지 않는 대표 모델을 등록함: ${base}`);
    for (const view of set.views)
      if (!keys.includes(`${base}${VIEW_SEPARATOR}${view.id}`)) problems.push(`모델이 없는 구도: ${base}${VIEW_SEPARATOR}${view.id}`);
  }
  return problems;
}

describe("상품 그림 파일", () => {
  it("상품마다 그림 파일을 하나씩 미리 만든다", () => {
    const files = generateStaticParams().map((params) => params.file);
    const viewCount = products.reduce(
      (sum, p) => sum + (p.art.model !== undefined && Object.hasOwn(artViews, p.art.model) ? artViews[p.art.model].views.length : 0),
      0,
    );
    expect(viewCount).toBeGreaterThan(0);
    expect(files).toHaveLength(products.length + viewCount);
    expect(new Set(files).size).toBe(files.length);
  });

  // 모든 상품 그림(실사풍 포함 수십 KB짜리)을 jsdom으로 파싱한다. 로컬은 0.5초 안팎이지만 커버리지를 켠 CI 러너에서는
  // 기본 제한 5초를 넘긴 적이 있어(main CI, v1.10.1 병합) 이 테스트만 제한을 넉넉히 준다.
  it("그림 파일은 선 색을 직접 칠한 올바른 SVG 문서다", { timeout: 30_000 }, () => {
    const parser = new DOMParser();
    for (const product of products) {
      const svg = productArtSvg(product.slug) ?? "";
      expect(svg, product.slug).toMatch(/^<svg[^>]*xmlns="http:\/\/www.w3.org\/2000\/svg"/);
      expect(svg, product.slug).not.toContain("currentColor");
      expect(parser.parseFromString(svg, "image/svg+xml").querySelector("parsererror"), product.slug).toBeNull();
    }
  });

  it("실사풍 그림은 모두 상품에 쓰이고, 그 상품은 실사풍 그림 파일을 받는다", () => {
    const used = new Set(products.map((p) => p.art.model).filter((model) => model !== undefined && Object.hasOwn(models, model)));
    expect(used.size).toBeGreaterThan(80);
    expect(modelProblems(Object.keys(models), used, artViews)).toEqual([]);
    // 실사풍 그림은 선 없이 면으로 칠한 묶음(<g stroke="none">)으로 들어간다.
    expect(productArtSvg("bang-olufsen-a8")).toContain('<g stroke="none">');
  });

  it("없는 상품은 404, 있는 상품은 SVG로 답한다", async () => {
    const ok = await request("bang-olufsen-a8.svg");
    expect(ok.status).toBe(200);
    expect(ok.headers.get("content-type")).toContain("image/svg+xml");
    expect((await request("no-such-product.svg")).status).toBe(404);
    expect((await request("bang-olufsen-a8.png")).status).toBe(404);
  });

  it("그림 모델과 구도 등록부의 어긋남은 모두 잡힌다(합성 입력)", () => {
    const registry: Registry = { a: { views: [{ id: "rear", label: "후면" }] } };
    const used = new Set<string | undefined>(["a", "b"]);
    expect(modelProblems(["a", "a--rear", "b"], used, registry)).toEqual([]);
    // 등록부에는 있는데 모델이 없다
    expect(modelProblems(["a", "b"], used, registry)).toEqual(["모델이 없는 구도: a--rear"]);
    // 모델은 있는데 등록부에 없다
    expect(modelProblems(["a", "a--rear", "a--side", "b"], used, registry)).toEqual(["등록부에 없는 구도: a--side"]);
    // 대표 모델이 없다 / 상품이 쓰지 않는다
    expect(modelProblems(["a", "a--rear", "b", "c--rear"], used, registry)).toEqual(["대표 모델이 없거나 쓰이지 않는 구도: c--rear"]);
    expect(modelProblems(["a", "a--rear", "b", "z", "z--rear"], used, registry)).toEqual([
      "쓰이지 않는 모델: z",
      "대표 모델이 없거나 쓰이지 않는 구도: z--rear",
    ]);
    // 쓰이지 않는 일반 모델
    expect(modelProblems(["a", "a--rear", "b", "q"], used, registry)).toEqual(["쓰이지 않는 모델: q"]);
    // 상품이 쓰지 않는 대표 모델이 등록부에 있다
    expect(modelProblems(["a", "a--rear", "b"], new Set(["b"]), registry)).toEqual([
      "쓰이지 않는 모델: a",
      "대표 모델이 없거나 쓰이지 않는 구도: a--rear",
      "상품이 쓰지 않는 대표 모델을 등록함: a",
    ]);
  });

  it("상품 slug에는 구도 구분자(--)가 없다", () => {
    expect(products.filter((p) => p.slug.includes(VIEW_SEPARATOR)).map((p) => p.slug)).toEqual([]);
  });

  it("구도 그림 파일(/art/<slug>--<구도 id>.svg)은 등록된 구도에만 있다", async () => {
    const files = generateStaticParams().map((params) => params.file);
    expect(files).toContain("phoenix-keyboard--rear.svg");
    expect(files).not.toContain("bang-olufsen-a8--rear.svg");
    const ok = await request("phoenix-keyboard--rear.svg");
    expect(ok.status).toBe(200);
    expect(ok.headers.get("content-type")).toContain("image/svg+xml");
    const svg = productArtSvg("phoenix-keyboard--rear") ?? "";
    expect(svg).toContain("phx-rear");
    expect(svg).not.toEqual(productArtSvg("phoenix-keyboard"));
    expect(new DOMParser().parseFromString(svg, "image/svg+xml").querySelector("parsererror")).toBeNull();
    // 상품에 없는 구도·없는 상품·낡은 주소는 404
    expect((await request("phoenix-keyboard--side.svg")).status).toBe(404);
    expect((await request("bang-olufsen-a8--rear.svg")).status).toBe(404);
    expect((await request("no-such-product--rear.svg")).status).toBe(404);
    expect((await request("phoenix-keyboard-rear.svg")).status).toBe(404);
    expect((await request("phoenix-keyboard--.svg")).status).toBe(404);
    expect((await request("--rear.svg")).status).toBe(404);
  });
});
