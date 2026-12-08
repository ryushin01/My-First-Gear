// 예산별 빠른 견적: 예산과 용도를 고르면 호환되는 PC 구성을 찾아 준다.
import { buildSlots, buildTotal, checkBuild, type Build } from "./compatibility";
import { products } from "./products";
import type { CategoryId, PartKind, Product } from "./types";

/** 용도: 게임, 작업(영상·3D·개발), 사무·학습. */
export type Purpose = "game" | "work" | "office";

/** 화면의 용도 고르기 라디오에 쓰는 목록. */
export const purposes: { value: Purpose; label: string; description: string }[] = [
  { value: "game", label: "게임", description: "그래픽카드에 예산을 먼저 씁니다." },
  { value: "work", label: "작업", description: "CPU와 메모리에 예산을 먼저 씁니다 (영상·3D·개발)." },
  { value: "office", label: "사무·학습", description: "호환되는 가장 저렴한 구성을 고릅니다." },
];

/** 고를 수 있는 예산(만 원 단위 → 원으로 바꿈). */
export const budgets = [100, 150, 200, 300, 500].map((man) => ({ value: man * 10_000, label: `${man}만 원` }));

/**
 * 용도별로 어느 부품에 돈을 쓸지의 가중치(가격을 성능의 대략적인 대리 값으로 쓴다).
 * Exclude<Purpose, "office">: 사무용은 "가장 싸게"라 가중치가 필요 없어 뺀다. Partial은 모든 부품을 적지 않아도 된다는 뜻.
 */
const WEIGHTS: Record<Exclude<Purpose, "office">, Partial<Record<PartKind, number>>> = {
  game: { gpu: 3, cpu: 1.5, memory: 0.5, storage: 0.5, mainboard: 0.2, psu: 0.2, case: 0.2, cooler: 0.2 },
  work: { cpu: 3, memory: 2, gpu: 1, storage: 0.8, mainboard: 0.3, psu: 0.2, case: 0.2, cooler: 0.3 },
};

/** 추천 결과: 고른 구성과 합계. */
export type Recommendation = { build: Build; total: number };

/**
 * 예산과 용도에 맞는 PC 구성을 고른다. 재고가 있는 부품의 모든 조합 중 호환 오류가 없고 예산 안인 것만 본다.
 * 사무용은 내장 그래픽이 있으면 그래픽카드를 빼고 가장 저렴한 구성을 고른다. 맞는 구성이 없으면 null.
 */
export function recommendBuild(budget: number, purpose: Purpose, source: Product[] = products): Recommendation | null {
  // 부품 종류별로 재고 있는 상품만 모은다. 부품 종류 이름과 카테고리 id가 같아서 그대로 비교한다.
  const pool = (part: PartKind) => source.filter((p) => p.categoryId === (part as CategoryId) && p.stock > 0);
  // 칸(슬롯)마다 고를 수 있는 후보 목록.
  const choices = buildSlots.map((slot) => ({
    part: slot.part,
    // 그래픽카드는 "없음"(undefined)도 후보로 넣는다(내장 그래픽 CPU면 빼도 된다).
    options: slot.part === "gpu" ? [undefined, ...pool("gpu")] : pool(slot.part),
  }));

  // 지금까지 찾은 가장 좋은 구성. 처음에는 없다.
  let best: { build: Build; total: number; score: number } | null = null;
  // 깊이 우선 탐색: 칸을 하나씩 채우며 모든 조합을 훑는다(재귀 함수).
  const walk = (index: number, build: Build, total: number) => {
    // 이미 예산을 넘었으면 더 채워 봐야 소용없으니 여기서 멈춘다(가지치기).
    if (total > budget) return;
    // 모든 칸을 채웠으면 평가한다.
    if (index === choices.length) {
      // 호환 오류가 하나라도 있으면 버린다.
      if (checkBuild(build).some((issue) => issue.level === "error")) return;
      // 점수: 사무용은 쌀수록 높고(-합계), 나머지는 가중치 × 가격의 합이 클수록 높다.
      const score =
        purpose === "office"
          ? -total
          : Object.entries(build).reduce((sum, [part, p]) => sum + (WEIGHTS[purpose][part as PartKind] ?? 0) * (p?.price ?? 0), 0);
      // 점수가 더 높거나, 같으면 더 싼 구성으로 바꾼다. 다음 탐색이 고치지 않게 복사해 둔다.
      if (!best || score > best.score || (score === best.score && total < best.total)) best = { build: { ...build }, total, score };
      return;
    }
    // 이번 칸의 후보를 하나씩 넣어 보고 다음 칸으로 내려간다.
    const { part, options } = choices[index];
    for (const option of options) {
      // build를 그대로 고치면 다른 갈래와 섞이므로 매번 복사한다.
      const next = { ...build };
      if (option) next[part] = option;
      // "없음" 후보면 그 칸을 비운다.
      else delete next[part];
      walk(index + 1, next, total + (option?.price ?? 0));
    }
  };
  // 빈 구성, 0원에서 시작한다.
  walk(0, {}, 0);
  // best는 안쪽 함수에서 바뀌어 TypeScript가 흐름을 따라가지 못한다(여전히 null로 봄). 그래서 여기서만 타입을 다시 알려 준다.
  const found = best as { build: Build; total: number } | null;
  // 합계는 구성에서 다시 계산해 돌려준다.
  return found ? { build: found.build, total: buildTotal(found.build) } : null;
}
