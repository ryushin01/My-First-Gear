// V 셋업 배치도의 실제 모델 목록(피드)을 쇼핑몰 상품으로 바꾼다.
// V에는 가격·재고·평점이 없으므로 표(vPrices)와 해시로 늘 같은 가상 값을 만든다.
import { getCategory } from "../categories";
import type { ArtKind, CategoryId, PartCompat, Product, Spec } from "../types";
import { vAliases } from "./aliases";
import type { PlannerFeed, PlannerFeedItem } from "./feeds";
import { fallbackPrices, vPrices } from "./vPrices";

/** V 물건 종류 → 쇼핑몰 카테고리. 표에 없는 종류는 가져오지 않는다. */
const KIND_CATEGORY: Readonly<Record<string, CategoryId>> = {
  desk: "desk",
  stand: "furniture",
  chair: "chair",
  sofa: "furniture",
  monitor: "monitor",
  tv: "electronics",
  pc: "desktop",
  console: "console",
  laptop: "laptop",
  keyboard: "keyboard",
  mouse: "mouse",
  mousepad: "desk-accessory",
  palmrest: "desk-accessory",
  lightbar: "lighting",
  arm: "monitor-arm",
  footrest: "furniture",
  headphones: "headphone",
  earphones: "earphone",
  "audio-device": "amp-dac",
  handheld: "electronics",
  holder: "desk-accessory",
  hub: "electronics",
  decor: "desk-accessory",
  shelf: "furniture",
  lamp: "lighting",
  speaker: "speaker",
  subwoofer: "speaker",
  soundbar: "speaker",
  receiver: "amp-dac",
  outlet: "desk-accessory",
  strip: "desk-accessory",
};

/** V 물건 종류 → 상품 그림 종류. */
const KIND_ART: Readonly<Record<string, ArtKind>> = {
  desk: "desk",
  stand: "shelf",
  chair: "chair",
  sofa: "chair",
  monitor: "monitor",
  tv: "tv",
  pc: "case",
  console: "console",
  laptop: "laptop",
  keyboard: "keyboard",
  mouse: "mouse",
  mousepad: "accessory",
  palmrest: "accessory",
  lightbar: "lamp",
  arm: "monitor-arm",
  footrest: "shelf",
  headphones: "headphone",
  earphones: "earphone",
  "audio-device": "amp",
  handheld: "tablet",
  holder: "accessory",
  hub: "amp",
  decor: "accessory",
  shelf: "shelf",
  lamp: "lamp",
  speaker: "speaker",
  subwoofer: "speaker",
  soundbar: "speaker",
  receiver: "amp",
  outlet: "accessory",
  strip: "accessory",
};

/** 종류만으로는 카테고리가 어긋나는 모델(예: V에서는 pc 종류지만 쇼핑몰에서는 케이스로 판다). */
const CATEGORY_OVERRIDES: Readonly<Record<string, CategoryId>> = {
  "lian-li-o11-dynamic-evo": "case",
  "nzxt-h9-flow": "case",
  "apple-imac-24": "desktop",
  "astell-kern-ak120": "dap",
  "cowon-plenue-v": "dap",
  "sony-icf-506": "electronics",
  "8bitdo-micro": "console",
};

/** PC 견적에서 호환성을 따질 수 있게 케이스 값을 더한다. */
const COMPAT_OVERRIDES: Readonly<Record<string, PartCompat>> = {
  "lian-li-o11-dynamic-evo": {
    part: "case",
    boards: ["E-ATX", "ATX", "mATX", "ITX"],
    maxGpuLengthMm: 422,
    maxCoolerHeightMm: 167,
    maxGpuSlots: 4,
    psuFormFactors: ["ATX"],
  },
  "nzxt-h9-flow": {
    part: "case",
    boards: ["E-ATX", "ATX", "mATX", "ITX"],
    maxGpuLengthMm: 435,
    maxCoolerHeightMm: 165,
    maxGpuSlots: 4,
    psuFormFactors: ["ATX"],
  },
};

/** 소비 전력 값의 근거를 한국어로 보여 주는 표. */
const WATTS_BASIS: Readonly<Record<string, string>> = {
  max: "최대",
  typical: "평소",
  rated: "정격",
  listed: "제조사 표기",
  psu: "전원부 정격",
  adapter: "어댑터 정격",
  measured: "실측",
  estimate: "추정",
  default: "기본값",
};

/**
 * 표에서 자기 속성만 읽는다. 피드 값이 "constructor"처럼 객체가 물려받은 이름이어도
 * 상속 값을 돌려주지 않아, 이상한 피드 한 줄이 카탈로그 전체를 멈추지 않는다.
 * Object.hasOwn: 객체가 직접 가진 속성인지 확인한다(프로토타입에서 물려받은 것은 false).
 */
const own = <T>(table: Readonly<Record<string, T>>, key: string | undefined): T | undefined =>
  key !== undefined && Object.hasOwn(table, key) ? table[key] : undefined;

/** 그림 강조 색 후보. 해시 값으로 하나를 고른다. */
const PALETTE = ["#ff3131", "#7b3fe4", "#1a9fff", "#e8a33d", "#2fbf71", "#e84393", "#9aa4b1", "#ff7a00"];

/** 짝으로 놓는 스피커처럼 한 상품을 V가 둘로 나눠 둔 모델의 id 끝. */
const PAIR = /-(active|passive|primary|secondary|left|right)$/;
/** 서브우퍼처럼 본체에 딸린 모델의 id 끝. */
const SUB = "-sub";

/** 같은 입력에는 늘 같은 값을 주는 32비트 해시(FNV-1a). 무작위 대신 써서 빌드할 때마다 값이 바뀌지 않게 한다. */
function hash(text: string): number {
  // FNV-1a의 시작 값(오프셋 기준).
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    // ^=: 비트 XOR로 글자 코드를 섞는다.
    h ^= text.charCodeAt(i);
    // Math.imul: 32비트 정수 곱셈. 보통 곱셈은 큰 수에서 정밀도를 잃는다.
    h = Math.imul(h, 0x01000193);
  }
  // >>> 0: 부호 없는 32비트 정수로 바꾼다(음수가 나오지 않게).
  return h >>> 0;
}

/** 소수 첫째 자리까지 반올림해 글자로 만든다. */
const num = (value: number) => String(Math.round(value * 10) / 10);

/** 배치도에서만 뜻이 있는 말을 상품 이름에서 뺀다(예: "(세워 둠)"). */
function cleanName(name: string): string {
  return name.replace(/\s*\((세워 둠|독에 꽂은 상태|케이스)\)/g, "").trim();
}

/** 짝 모델의 이름에서 좌우·주/보조 표시를 지우고 "(한 쌍)"을 붙인다. */
function pairName(name: string): string {
  const base = name
    .replace(/\s*\((오른쪽|왼쪽|주 스피커|보조 스피커)[^)]*\)/g, "")
    .replace(/(액티브|패시브)\s*/g, "")
    .trim();
  return `${base} (한 쌍)`;
}

/** 쇼핑몰에 이미 있는 제품의 V 모델 id: slug가 같거나 별칭 표에 있는 것. */
function knownVIds(native: readonly Product[]): Set<string> {
  const ids = new Set<string>();
  for (const product of native) {
    ids.add(product.slug);
    for (const alias of vAliases[product.slug] ?? []) ids.add(alias);
  }
  return ids;
}

/** V 모델을 상품 단위로 묶는다. 스피커 한 쌍, 사운드바와 서브우퍼는 한 상품이다. */
function groupModels(items: readonly PlannerFeedItem[]): Map<string, PlannerFeedItem[]> {
  const ids = new Set(items.map((item) => item.id));
  const groups = new Map<string, PlannerFeedItem[]>();
  for (const item of items) {
    let base = item.id;
    // 짝 모델은 끝말(-left 등)을 뗀 id로 묶는다.
    if (PAIR.test(item.id)) base = item.id.replace(PAIR, "");
    // -sub 모델은 본체가 피드에 있을 때만 본체에 묶는다.
    else if (item.id.endsWith(SUB) && ids.has(item.id.slice(0, -SUB.length))) base = item.id.slice(0, -SUB.length);
    // 같은 묶음의 기존 배열에 더한다(없으면 새 배열).
    groups.set(base, [...(groups.get(base) ?? []), item]);
  }
  return groups;
}

/** 상품 상세의 사양 표를 V 값으로 만든다. */
function specsOf(main: PlannerFeedItem, group: readonly PlannerFeedItem[], watts: number, estimate: boolean): Spec[] {
  const specs: Spec[] = [
    {
      label: "놓는 자리",
      // 여러 모델을 묶은 상품이면 "(한 개)" 치수라고 밝히고, 추정 치수면 그렇게 적는다.
      value: `가로 ${num(main.width)} × 세로 ${num(main.depth)}cm${group.length > 1 ? " (한 개)" : ""}${estimate ? ", 추정" : ""}`,
    },
  ];
  // 전력이 있으면 근거와 함께, 없고 USB 전원이면 그렇게 적는다.
  if (watts > 0) {
    const basis = own(WATTS_BASIS, main.wattsBasis);
    specs.push({ label: "소비 전력", value: `${num(watts)}W${basis ? ` (${basis})` : ""}` });
  } else if (main.wattsBasis === "usb") {
    specs.push({ label: "전원", value: "USB 전원" });
  }
  if (main.cable > 0) specs.push({ label: "전원 케이블", value: `${num(main.cable)}cm` });
  if (main.diagonalInch) specs.push({ label: "화면 크기", value: `${num(main.diagonalInch)}인치` });
  if (main.ports) specs.push({ label: "콘센트", value: `${main.ports}구` });
  specs.push({ label: "출처", value: "V 셋업 배치도 실제 모델" });
  return specs;
}

/**
 * V 피드에서 쇼핑몰에 없는 제품만 상품으로 만든다.
 * 가격·재고·평점은 다른 상품처럼 지어낸 값이고, 같은 모델에는 늘 같은 값이 나온다.
 */
export function productsFromV(feed: PlannerFeed, native: readonly Product[]): Product[] {
  const known = knownVIds(native);
  const result: Product[] = [];

  for (const [slug, group] of groupModels(feed.items)) {
    // 이미 파는 제품이면(묶음의 어느 모델이든) 건너뛴다.
    if (known.has(slug) || group.some((item) => known.has(item.id))) continue;
    // 대표 모델: id가 묶음 이름과 같은 것, 없으면 전력이 가장 큰 것(본체).
    const main = group.find((item) => item.id === slug) ?? [...group].sort((a, b) => b.watts - a.watts)[0];
    const categoryId = own(CATEGORY_OVERRIDES, main.id) ?? own(KIND_CATEGORY, main.kind);
    // 카테고리를 정하지 못한 종류는 가져오지 않는다.
    if (!categoryId) continue;

    // 짝 모델만으로 된 묶음이면 한 쌍, 그 밖의 여러 모델 묶음이면 서브우퍼 포함 구성으로 본다.
    const isPair = group.length > 1 && group.every((item) => PAIR.test(item.id));
    const withSub = group.length > 1 && !isPair;
    const raw = isPair ? pairName(main.name) : `${cleanName(main.name)}${withSub ? " (서브우퍼 포함)" : ""}`;
    // 이름이 브랜드로 시작하지 않으면 앞에 붙인다.
    const name = raw.startsWith(main.brand) ? raw : `${main.brand} ${raw}`;
    // 묶음 전체의 소비 전력.
    const watts = group.reduce((sum, item) => sum + item.watts, 0);
    const estimate = group.some((item) => item.dimsBasis === "estimate");
    // slug 해시로 재고·평점·색을 정한다. >>> 8처럼 비트를 밀어 서로 다른 값을 꺼낸다.
    const h = hash(slug);
    const art: ArtKind = categoryId === "dap" ? "dap" : (own(KIND_ART, main.kind) ?? "accessory");
    const compat = own(COMPAT_OVERRIDES, main.id);

    result.push({
      // V에서 온 상품 id는 p-v-로 시작해 쉽게 구별한다.
      id: `p-v-${slug}`,
      slug,
      name,
      brand: main.brand,
      categoryId,
      // 판매가: 모델 표 → 카테고리 기본값 → 99,000원.
      price: own(vPrices, slug) ?? own(fallbackPrices, categoryId) ?? 99_000,
      // 재고 3~40개.
      stock: 3 + (h % 38),
      purchaseMode: "cart",
      art: { kind: art, accent: PALETTE[h % PALETTE.length], model: slug },
      tagline: `V 배치도에서 온 ${getCategory(categoryId).name}`,
      // 템플릿 문자열 안에 ${} 조건식을 넣어 추정 치수일 때만 문장을 덧붙인다.
      description: `${name}입니다. V 셋업 배치도의 실제 모델 카탈로그에서 가져온 상품이라 놓는 자리와 소비 전력을 V의 값으로 보여 줍니다.${
        estimate ? " 치수는 제조사 값을 찾지 못해 비슷한 제품으로 추정했습니다." : ""
      }`,
      specs: specsOf(main, group, watts, estimate),
      ...(compat ? { compat } : {}),
      // 평점 4.3~4.9.
      rating: (43 + ((h >>> 8) % 7)) / 10,
      reviewCount: 4 + ((h >>> 12) % 240),
      // 직접 올린 상품보다 뒤에 오도록 판매 순위를 300부터 매긴다.
      salesRank: 300 + result.length,
      footprint: { widthCm: main.width, depthCm: main.depth },
      vModelId: main.id,
      source: "v",
    });
  }
  return result;
}

/** 쇼핑몰 상품 가운데 V에도 있는 것에 V 모델 id를 단다. 상품 화면이 V로 이어 준다. */
export function linkToV(native: readonly Product[], feed: PlannerFeed): Product[] {
  const ids = new Set(feed.items.map((item) => item.id));
  return native.map((product) => {
    // slug가 그대로 있으면 그것, 아니면 별칭 표에서 피드에 있는 id를 찾는다.
    const vModelId = ids.has(product.slug) ? product.slug : vAliases[product.slug]?.find((alias) => ids.has(alias));
    // 원본 객체를 바꾸지 않고 새 객체를 만든다.
    return vModelId ? { ...product, vModelId } : product;
  });
}
