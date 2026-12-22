// 상품 이미지 폴더 이름 표(docs/product-images.csv) 시험
// 표가 낡으면 실패하므로, 상품을 더하거나 사진을 등록하면 `pnpm --filter shop exec vitest run -u imageTable`로 다시 만든다.
import { describe, expect, it } from "vitest";
import { getCategory, products } from "@mfg/catalog";
import { artViewSetOf, photoArtViews, viewFileName } from "@mfg/gear-art/server";

/** 쉼표·따옴표·줄바꿈이 든 칸을 CSV 규칙대로 감싼다. */
const cell = (value: string | number) => {
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

describe("상품 이미지 폴더 이름 표", () => {
  it("모든 상품의 폴더 이름(slug), 이름, 현재 그림, 파일 경로 예시를 담은 CSV와 같다", async () => {
    const header = ["폴더 이름(slug)", "이름", "영문 이름", "브랜드", "카테고리", "현재 그림", "사진 구도 수", "교체할 파일 경로 예시"];
    const rows = [...products]
      .sort((a, b) => a.slug.localeCompare(b.slug))
      .map((product) => {
        // 사진 등록부에 있으면 사진(대표 + 구도), 없으면 코드로 그린 SVG다.
        const set = artViewSetOf(product.slug, photoArtViews);
        const count = set ? 1 + set.views.length : 0;
        // 사진 상품은 같은 이름의 파일만 바꾸면 되고, SVG 상품은 파일을 넣은 뒤 등록부에 한 줄을 더해야 한다.
        const path = `apps/shop/public/art/${product.slug}.webp` + (set ? "" : " (새로 넣으면 photoArtViews에 등록)");
        return [
          product.slug,
          product.name,
          product.nameEn ?? "",
          product.brand,
          getCategory(product.categoryId).name,
          set ? "사진" : "SVG",
          count,
          path,
        ];
      });
    // 엑셀이 한글을 깨뜨리지 않게 UTF-8 BOM을 붙인다.
    const csv = "﻿" + [header, ...rows].map((row) => row.map(cell).join(",")).join("\r\n") + "\r\n";
    await expect(csv).toMatchFileSnapshot("../../../../../docs/product-images.csv");
  });

  it("사진 구도의 파일 이름 규칙은 대표 `<slug>.webp`, 그 외 `<slug>--<번호>.webp`다", () => {
    expect(viewFileName("herman-miller-aeron", "2")).toBe("herman-miller-aeron--2");
  });
});
