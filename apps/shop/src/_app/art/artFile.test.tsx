// 상품 그림 파일 시험: 상품마다 그림 파일이 만들어지는지, 그림 모델과 구도 등록부가 어긋나지 않는지 본다.
// 시험 도구
import { describe, expect, it } from "vitest";
// 상품 목록
import { products } from "@mfg/catalog";
// 구도 등록부, 구분자, 모델 표와 타입
import { artViews, isPhotoArtFile, VIEW_SEPARATOR, models, type ArtViewSet } from "@mfg/gear-art/server";
// 그림 파일 라우트의 함수
import { GET, generateStaticParams, productArtSvg } from "./artFile";

/** 그림 파일 요청을 직접 부르는 도우미 */
const request = (file: string) => GET(new Request(`http://x/art/${file}`), { params: Promise.resolve({ file }) });

/** 구도 등록부 타입 */
type Registry = Readonly<Record<string, ArtViewSet>>;

/**
 * 그림 모델 키와 구도 등록부의 어긋남을 문장으로 돌려준다(빈 목록이면 정상).
 * - 구도 모델(키에 `--` 포함)은 대표 모델이 상품에 쓰이고 등록부에 그 구도가 있어야 한다.
 * - 등록부의 구도는 모델이 있어야 하고, 등록부의 대표 모델은 상품이 써야 한다.
 * - 구도 아닌 모델은 상품이 써야 한다.
 */
function modelProblems(keys: string[], used: Set<string | undefined>, registry: Registry): string[] {
  // 발견한 문제 목록
  const problems: string[] = [];
  // 모델 키마다
  for (const key of keys) {
    // 구분자(--)가 있는지 찾아
    const at = key.lastIndexOf(VIEW_SEPARATOR);
    // 구분자가 없으면 일반 모델: 상품이 쓰지 않으면 문제
    if (at < 0) {
      if (!used.has(key)) problems.push(`쓰이지 않는 모델: ${key}`);
      continue;
    }
    // 구분자가 있으면 대표 키와 구도 id로 나눈다.
    const base = key.slice(0, at);
    const id = key.slice(at + VIEW_SEPARATOR.length);
    // 대표 모델이 없거나 상품이 쓰지 않으면 문제, 있어도 등록부에 없는 구도면 문제
    if (!keys.includes(base) || !used.has(base)) problems.push(`대표 모델이 없거나 쓰이지 않는 구도: ${key}`);
    else if (!registry[base]?.views.some((view) => view.id === id)) problems.push(`등록부에 없는 구도: ${key}`);
  }
  // 등록부를 거꾸로 확인한다: 대표 모델을 상품이 써야 하고
  for (const [base, set] of Object.entries(registry)) {
    if (!used.has(base)) problems.push(`상품이 쓰지 않는 대표 모델을 등록함: ${base}`);
    // 등록한 구도마다 모델이 있어야 한다.
    for (const view of set.views)
      if (!keys.includes(`${base}${VIEW_SEPARATOR}${view.id}`)) problems.push(`모델이 없는 구도: ${base}${VIEW_SEPARATOR}${view.id}`);
  }
  return problems;
}

// 상품 그림 파일
describe("상품 그림 파일", () => {
  // 상품마다 그림 파일을 하나씩 미리 만든다.
  it("상품마다 그림 파일을 하나씩 미리 만든다", () => {
    // 미리 만드는 파일 목록
    const files = generateStaticParams().map((params) => params.file);
    // 구도가 등록된 상품의 구도 수를 센다.
    const viewCount = products.reduce(
      (sum, p) => sum + (p.art.model !== undefined && Object.hasOwn(artViews, p.art.model) ? artViews[p.art.model].views.length : 0),
      0,
    );
    // 구도가 하나 이상 있고
    expect(viewCount).toBeGreaterThan(0);
    // 파일 수 = 상품 수 + 구도 수이며
    // 사진 그림 상품은 SVG 대표 파일을 만들지 않는다.
    const photoCount = products.filter((p) => isPhotoArtFile(p.slug)).length;
    expect(files).toHaveLength(products.length - photoCount + viewCount);
    // 겹치는 파일이 없다.
    expect(new Set(files).size).toBe(files.length);
  });

  // 모든 상품 그림(실사풍 포함 수십 KB짜리)을 jsdom으로 파싱한다. 로컬은 0.5초 안팎이지만 커버리지를 켠 CI 러너에서는
  // 기본 제한 5초를 넘긴 적이 있어(main CI, v1.10.1 병합) 이 테스트만 제한을 넉넉히 준다.
  // 그림 파일은 선 색을 직접 칠한 올바른 SVG 문서다.
  it("그림 파일은 선 색을 직접 칠한 올바른 SVG 문서다", { timeout: 30_000 }, () => {
    const parser = new DOMParser();
    for (const product of products) {
      // 상품마다 SVG를 만들어
      const svg = productArtSvg(product.slug) ?? "";
      // SVG 시작 태그와 이름공간이 있고
      expect(svg, product.slug).toMatch(/^<svg[^>]*xmlns="http:\/\/www.w3.org\/2000\/svg"/);
      // currentColor가 남아 있지 않으며(이미지로 쓰이므로 색을 직접 칠한다)
      expect(svg, product.slug).not.toContain("currentColor");
      // XML 해석 오류가 없다.
      expect(parser.parseFromString(svg, "image/svg+xml").querySelector("parsererror"), product.slug).toBeNull();
    }
  });

  // 실사풍 그림은 모두 상품에 쓰이고, 그 상품은 실사풍 그림 파일을 받는다.
  it("실사풍 그림은 모두 상품에 쓰이고, 그 상품은 실사풍 그림 파일을 받는다", () => {
    // 상품이 쓰는 그림 모델 집합
    const used = new Set(products.map((p) => p.art.model).filter((model) => model !== undefined && Object.hasOwn(models, model)));
    // 80개가 넘고
    expect(used.size).toBeGreaterThan(80);
    // 모델과 등록부가 어긋나지 않는다.
    // 실사풍 그림은 선 없이 면으로 칠한 묶음(<g stroke="none">)으로 들어간다.
    expect(modelProblems(Object.keys(models), used, artViews)).toEqual([]);
    expect(productArtSvg("bang-olufsen-a8")).toContain('<g stroke="none">');
  });

  // 없는 상품은 404, 있는 상품은 SVG로 답한다.
  it("없는 상품은 404, 있는 상품은 SVG로 답한다", async () => {
    // 있는 상품은 200이고 SVG 형식이다.
    const ok = await request("bang-olufsen-a8.svg");
    expect(ok.status).toBe(200);
    expect(ok.headers.get("content-type")).toContain("image/svg+xml");
    // 없는 상품이나 .svg가 아닌 이름은 404다.
    expect((await request("no-such-product.svg")).status).toBe(404);
    expect((await request("bang-olufsen-a8.png")).status).toBe(404);
  });

  // 그림 모델과 구도 등록부의 어긋남은 모두 잡힌다(합성 입력).
  it("그림 모델과 구도 등록부의 어긋남은 모두 잡힌다(합성 입력)", () => {
    // 임시 등록부와 상품 사용 목록으로
    const registry: Registry = { a: { views: [{ id: "rear", label: "후면" }] } };
    const used = new Set<string | undefined>(["a", "b"]);
    // 어긋남이 없으면 빈 목록이다.
    // 등록부에는 있는데 모델이 없다
    expect(modelProblems(["a", "a--rear", "b"], used, registry)).toEqual([]);
    // 모델은 있는데 등록부에 없다
    expect(modelProblems(["a", "b"], used, registry)).toEqual(["모델이 없는 구도: a--rear"]);
    // 대표 모델이 없다 / 상품이 쓰지 않는다
    expect(modelProblems(["a", "a--rear", "a--side", "b"], used, registry)).toEqual(["등록부에 없는 구도: a--side"]);
    expect(modelProblems(["a", "a--rear", "b", "c--rear"], used, registry)).toEqual(["대표 모델이 없거나 쓰이지 않는 구도: c--rear"]);
    expect(modelProblems(["a", "a--rear", "b", "z", "z--rear"], used, registry)).toEqual([
      "쓰이지 않는 모델: z",
      "대표 모델이 없거나 쓰이지 않는 구도: z--rear",
      // 쓰이지 않는 일반 모델
    ]);
    // 상품이 쓰지 않는 대표 모델이 등록부에 있다
    expect(modelProblems(["a", "a--rear", "b", "q"], used, registry)).toEqual(["쓰이지 않는 모델: q"]);
    expect(modelProblems(["a", "a--rear", "b"], new Set(["b"]), registry)).toEqual([
      "쓰이지 않는 모델: a",
      "대표 모델이 없거나 쓰이지 않는 구도: a--rear",
      "상품이 쓰지 않는 대표 모델을 등록함: a",
    ]);
  });

  // 상품 slug에는 구도 구분자(--)가 없다.
  it("상품 slug에는 구도 구분자(--)가 없다", () => {
    expect(products.filter((p) => p.slug.includes(VIEW_SEPARATOR)).map((p) => p.slug)).toEqual([]);
  });

  // 구도 그림 파일(/art/<slug>--<구도 id>.svg)은 등록된 구도에만 있다.
  it("구도 그림 파일(/art/<slug>--<구도 id>.svg)은 등록된 구도에만 있다", async () => {
    const files = generateStaticParams().map((params) => params.file);
    // 등록된 구도의 파일은 미리 만들고
    expect(files).toContain("phoenix-keyboard--rear.svg");
    // 등록되지 않은 구도의 파일은 만들지 않는다.
    expect(files).not.toContain("bang-olufsen-a8--rear.svg");
    // 등록된 구도의 파일은 200 SVG로 답하며
    const ok = await request("phoenix-keyboard--rear.svg");
    expect(ok.status).toBe(200);
    expect(ok.headers.get("content-type")).toContain("image/svg+xml");
    // 대표 그림과 다른 그림이고
    const svg = productArtSvg("phoenix-keyboard--rear") ?? "";
    expect(svg).toContain("phx-rear");
    expect(svg).not.toEqual(productArtSvg("phoenix-keyboard"));
    // 올바른 SVG다.
    // 상품에 없는 구도·없는 상품·낡은 주소는 404
    expect(new DOMParser().parseFromString(svg, "image/svg+xml").querySelector("parsererror")).toBeNull();
    expect((await request("phoenix-keyboard--side.svg")).status).toBe(404);
    expect((await request("bang-olufsen-a8--rear.svg")).status).toBe(404);
    expect((await request("no-such-product--rear.svg")).status).toBe(404);
    expect((await request("phoenix-keyboard-rear.svg")).status).toBe(404);
    expect((await request("phoenix-keyboard--.svg")).status).toBe(404);
    expect((await request("--rear.svg")).status).toBe(404);
  });
});
