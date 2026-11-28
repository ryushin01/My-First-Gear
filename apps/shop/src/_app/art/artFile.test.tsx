import { describe, expect, it } from "vitest";
import { products } from "@mfg/catalog";
import { hasRearView, models } from "@mfg/gear-art/server";
import { GET, generateStaticParams, productArtSvg } from "./artFile";

const request = (file: string) => GET(new Request(`http://x/art/${file}`), { params: Promise.resolve({ file }) });

/** 어떤 상품도 쓰지 않는 그림 키. 단, `-rear` 모델은 앞면 짝(`<키>`)을 상품이 쓰면 그 짝으로 쓰인다. */
const unusedModels = (keys: string[], used: Set<string | undefined>) =>
  keys.filter((key) => !used.has(key) && !(key.endsWith("-rear") && used.has(key.slice(0, -"-rear".length))));

describe("상품 그림 파일", () => {
  it("상품마다 그림 파일을 하나씩 미리 만든다", () => {
    const files = generateStaticParams().map((params) => params.file);
    const rearCount = products.filter((p) => hasRearView(p.art.model)).length;
    expect(rearCount).toBeGreaterThan(0);
    expect(files).toHaveLength(products.length + rearCount);
    expect(new Set(files).size).toBe(files.length);
  });

  it("그림 파일은 선 색을 직접 칠한 올바른 SVG 문서다", () => {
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
    expect(unusedModels(Object.keys(models), used)).toEqual([]);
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

  it("앞면 짝이 없는 -rear 모델은 쓰이지 않는 그림으로 잡힌다", () => {
    expect(unusedModels(["a", "a-rear"], new Set(["a"]))).toEqual([]);
    expect(unusedModels(["a", "b-rear"], new Set(["a"]))).toEqual(["b-rear"]);
  });

  it("후면 그림 파일(/art/<slug>-rear.svg)은 후면 모델이 있는 상품에만 있다", async () => {
    const files = generateStaticParams().map((params) => params.file);
    expect(files).toContain("phoenix-keyboard-rear.svg");
    expect(files).not.toContain("bang-olufsen-a8-rear.svg");
    const ok = await request("phoenix-keyboard-rear.svg");
    expect(ok.status).toBe(200);
    expect(ok.headers.get("content-type")).toContain("image/svg+xml");
    const svg = productArtSvg("phoenix-keyboard-rear") ?? "";
    expect(svg).toContain("phx-rear");
    expect(svg).not.toEqual(productArtSvg("phoenix-keyboard"));
    expect(new DOMParser().parseFromString(svg, "image/svg+xml").querySelector("parsererror")).toBeNull();
    expect((await request("bang-olufsen-a8-rear.svg")).status).toBe(404);
    expect((await request("no-such-product-rear.svg")).status).toBe(404);
  });
});
