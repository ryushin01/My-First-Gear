// 상품 사진 폴더(gear-photos)와 폴더 이름 표·사진 목록이 서로 맞는지 보는 시험
// 표가 낡으면 `pnpm --filter shop exec vitest run -u imageTable`, 사진을 넣거나 뺐으면 `pnpm photos`를 실행한다.
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { getCategory, products } from "@mfg/catalog";
import { artViewSetOf, photoArtViews, viewFileName } from "@mfg/gear-art/server";

// 저장소 맨 위(시험은 apps/shop에서 돈다)
const root = join(process.cwd(), "../..");
const SOURCE = join(root, "gear-photos");
const OUT = join(root, "apps/shop/public/art");

/** 쉼표·따옴표·줄바꿈이 든 칸을 CSV 규칙대로 감싼다. */
const cell = (value: string | number) => {
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

describe("상품 사진 폴더 이름 표", () => {
  it("모든 상품의 폴더 이름(slug), 이름, 현재 그림, 넣을 파일 경로 예시를 담은 CSV와 같다", async () => {
    const header = ["폴더 이름(slug)", "이름", "영문 이름", "브랜드", "카테고리", "현재 그림", "사진 장수", "넣을 파일 경로 예시"];
    const rows = [...products]
      .sort((a, b) => a.slug.localeCompare(b.slug))
      .map((product) => {
        // 사진 목록에 있으면 사진(대표 + 구도), 없으면 코드로 그린 SVG다.
        const set = artViewSetOf(product.slug, photoArtViews);
        return [
          product.slug,
          product.name,
          product.nameEn ?? "",
          product.brand,
          getCategory(product.categoryId).name,
          set ? "사진" : "SVG",
          set ? 1 + set.views.length : 0,
          `gear-photos/${product.slug}/1.png`,
        ];
      });
    // 엑셀이 한글을 깨뜨리지 않게 UTF-8 BOM을 붙인다.
    const csv = "﻿" + [header, ...rows].map((row) => row.map(cell).join(",")).join("\r\n") + "\r\n";
    await expect(csv).toMatchFileSnapshot("../../../../../gear-photos/폴더이름.csv");
  });
});

describe("상품 사진 목록(pnpm photos가 만든 것)", () => {
  it("목록의 상품은 모두 카탈로그에 있고, 대표부터 마지막 구도까지 그림 파일이 있다", () => {
    const slugs = new Set(products.map((product) => product.slug));
    for (const [slug, set] of Object.entries(photoArtViews)) {
      expect(slugs.has(slug), `${slug}: 카탈로그에 없는 slug`).toBe(true);
      for (const name of [slug, ...set.views.map((view) => viewFileName(slug, view.id))]) {
        expect(existsSync(join(OUT, `${name}.webp`)), `${name}.webp가 없습니다`).toBe(true);
      }
    }
  });

  it("그림 폴더의 WebP는 모두 목록에 있다(파일만 넣고 pnpm photos를 안 돌리면 실패)", () => {
    for (const file of readdirSync(OUT).filter((name) => name.endsWith(".webp"))) {
      const [slug, view] = file.replace(/\.webp$/, "").split("--");
      const set = artViewSetOf(slug, photoArtViews);
      const listed = set !== null && (view === undefined || set.views.some((item) => item.id === view));
      expect(listed, `${file}: 목록에 없음. pnpm photos를 실행하세요`).toBe(true);
    }
  });

  it("gear-photos의 폴더는 카탈로그의 slug이고, 원본이 기록(manifest.json)과 같다", () => {
    const manifest: Record<string, string[]> = JSON.parse(readFileSync(join(SOURCE, "manifest.json"), "utf8"));
    const slugs = new Set(products.map((product) => product.slug));
    const folders = readdirSync(SOURCE).filter((name) => statSync(join(SOURCE, name)).isDirectory());
    // 폴더를 지웠는데 기록이 남아 있어도 실패한다.
    expect(Object.keys(manifest).sort(), "gear-photos 폴더와 기록이 다릅니다. pnpm photos를 실행하세요").toEqual([...folders].sort());
    for (const slug of folders) {
      expect(slugs.has(slug), `gear-photos/${slug}: 폴더이름.csv에 없는 폴더 이름`).toBe(true);
      // 스크립트와 같은 순서(이름의 숫자 순서)로 원본 해시를 견준다.
      const hashes = readdirSync(join(SOURCE, slug))
        .filter((name) => /^\d+\.(png|jpe?g|webp)$/i.test(name))
        .sort((a, b) => parseInt(a, 10) - parseInt(b, 10))
        .map((name) =>
          createHash("sha256")
            .update(readFileSync(join(SOURCE, slug, name)))
            .digest("hex"),
        );
      expect(manifest[slug], `gear-photos/${slug}: 사진이 바뀌었습니다. pnpm photos를 실행하세요`).toEqual(hashes);
    }
  });
});
