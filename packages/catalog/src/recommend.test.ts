// 빠른 견적이 가지치기를 해도 모든 조합을 훑는 방식과 같은 답을 내는지 보는 시험
import { describe, expect, it } from "vitest";
import { buildSlots, buildTotal, checkBuild, type Build } from "./compatibility";
import { newProducts } from "./newProducts";
import { products } from "./products";
import { recommendBuild, type Purpose } from "./recommend";
import type { CategoryId, PartKind, Product } from "./types";

const WEIGHTS: Record<Exclude<Purpose, "office">, Partial<Record<PartKind, number>>> = {
  game: { gpu: 3, cpu: 1.5, memory: 0.5, storage: 0.5, mainboard: 0.2, psu: 0.2, case: 0.2, cooler: 0.2 },
  work: { cpu: 3, memory: 2, gpu: 1, storage: 0.8, mainboard: 0.3, psu: 0.2, case: 0.2, cooler: 0.3 },
};

/** 가지치기 없이 모든 조합을 훑는 기준 답(1.15.x까지의 방식). 느려서 상품 수를 줄여 쓴다. */
function bruteForce(budget: number, purpose: Purpose, source: Product[]) {
  const choices = buildSlots.map((slot) => {
    const pool = source.filter((p) => p.categoryId === (slot.part as CategoryId) && p.stock > 0);
    return { part: slot.part, options: slot.part === "gpu" ? [undefined, ...pool] : pool };
  });
  let best: { build: Build; total: number; score: number } | null = null;
  const walk = (index: number, build: Build, total: number) => {
    if (total > budget) return;
    if (index === choices.length) {
      if (checkBuild(build).some((issue) => issue.level === "error")) return;
      const score =
        purpose === "office"
          ? -total
          : Object.entries(build).reduce((sum, [part, p]) => sum + (WEIGHTS[purpose][part as PartKind] ?? 0) * (p?.price ?? 0), 0);
      if (!best || score > best.score || (score === best.score && total < best.total)) best = { build: { ...build }, total, score };
      return;
    }
    const { part, options } = choices[index];
    for (const option of options) {
      const next = { ...build };
      if (option) next[part] = option;
      else delete next[part];
      walk(index + 1, next, total + (option?.price ?? 0));
    }
  };
  walk(0, {}, 0);
  const found = best as { build: Build; total: number } | null;
  return found ? { build: found.build, total: buildTotal(found.build) } : null;
}

// 1.16.0에서 상품을 더하기 전의 카탈로그(기준 답이 몇십 ms 안에 나오는 크기)
const fresh = new Set(newProducts.map((p) => p.slug));
const before = products.filter((p) => !fresh.has(p.slug));
const slugs = (build: Build | undefined) => Object.fromEntries(Object.entries(build ?? {}).map(([part, p]) => [part, p?.slug]));

describe("빠른 견적 계산", () => {
  it("가지치기를 해도 모든 조합을 훑은 답과 같다", () => {
    // 기준 답은 모든 조합을 훑어 느리다(CI는 커버리지까지 재서 더 느림). 예산을 200만 원까지만 견준다.
    for (const budget of [1_000_000, 1_500_000, 2_000_000])
      for (const purpose of ["game", "work", "office"] as const) {
        const fast = recommendBuild(budget, purpose, before);
        const slow = bruteForce(budget, purpose, before);
        expect(fast?.total, `${budget} ${purpose}`).toBe(slow?.total);
        expect(slugs(fast?.build), `${budget} ${purpose}`).toEqual(slugs(slow?.build));
      }
  }, 60_000);

  it("상품이 늘어난 전체 카탈로그에서도 500만 원 견적을 곧바로 낸다", () => {
    const started = performance.now();
    for (const purpose of ["game", "work", "office"] as const) expect(recommendBuild(5_000_000, purpose)).not.toBeNull();
    // 전수 탐색은 같은 일을 하는 데 수십 초가 걸렸다. 넉넉히 1초 안을 본다.
    expect(performance.now() - started).toBeLessThan(1000);
  });
});
