// V 배치도에 넘기는 상품 목록(피드)을 만든다. /feed/gear.json으로 공개한다.
import { nativeProducts } from "../products";
import { deskSpecs, monitorSizes } from "../setup";
import type { Product } from "../types";
import { vAliases } from "./aliases";
import type { ShopFeed, ShopFeedItem } from "./feeds";

/** 사양 목록에서 이름(label)이 맞는 값을 찾는다. 없으면 undefined. */
const specValue = (product: Product, label: string) => product.specs.find((spec) => spec.label === label)?.value;

/** 상품 하나를 피드 항목으로 바꾼다. 배치도가 쓰는 크기(가로·깊이·인치)와 화면 비율을 함께 싣는다. */
function feedItem(product: Product): ShopFeedItem {
  // 모니터·책상은 실제 크기 표(setup.ts)가 있으면 그것을 먼저 쓴다.
  const monitor = monitorSizes[product.slug];
  const desk = deskSpecs[product.slug];
  // 모니터는 사양의 "크기"(예: 34인치 21:9)에서 숫자를 읽는다.
  const size = product.categoryId === "monitor" ? specValue(product, "크기") : undefined;
  // 정규식으로 "34인치"의 숫자를 꺼낸다. 숫자로 바꾸지 못하면(NaN) || undefined로 값을 비운다.
  const inch = monitor?.inch ?? (size ? Number(/(\d+(?:\.\d+)?)인치/.exec(size)?.[1]) || undefined : undefined);
  // "21:9"처럼 비율 부분만 꺼낸다.
  const aspect = size ? /(\d+):9/.exec(size)?.[0] : undefined;
  // 가로 폭(cm): 상품에 적힌 바닥 크기 → 모니터 표 → 책상 표 순으로 찾는다(mm는 10으로 나눠 cm).
  const widthCm = product.footprint?.widthCm ?? (monitor ? monitor.widthMm / 10 : desk ? desk.widthMm / 10 : undefined);
  const aliases = vAliases[product.slug];
  // 키보드 배열(예: 텐키리스)도 배치도에서 쓴다.
  const layout = product.categoryId === "keyboard" ? specValue(product, "배열") : undefined;
  return {
    id: product.slug,
    name: product.name,
    brand: product.brand,
    category: product.categoryId,
    price: product.price,
    // 값이 있을 때만 속성을 넣는다. ...(조건 ? { 키: 값 } : {}) 모양은 빈 객체를 펼치면 아무것도 더하지 않는 점을 쓴다.
    ...(aliases ? { aliases: [...aliases] } : {}),
    ...(widthCm ? { widthCm } : {}),
    ...(product.footprint ? { depthCm: product.footprint.depthCm } : {}),
    ...(inch ? { diagonalInch: inch } : {}),
    ...(aspect ? { aspect } : {}),
    ...(layout ? { layout } : {}),
  };
}

/**
 * 이 쇼핑몰이 직접 올린 상품만 싣는다(V에서 가져온 상품은 V로 되돌려 보내지 않는다).
 * 기본값으로 원본 상품을 쓰되, 테스트에서는 다른 목록을 넘길 수 있다.
 */
export function shopFeed(source: readonly Product[] = nativeProducts): ShopFeed {
  return { version: 1, source: "my-first-gear", items: source.filter((product) => product.source !== "v").map(feedItem) };
}
