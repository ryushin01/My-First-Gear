// 서버에 저장하는 견적·장바구니 줄 타입
import type { StoredBuild, StoredCartLine } from "@mfg/db";
/** 기기의 장바구니와 서버에 저장한 장바구니를 합친다. 같은 상품은 수량이 많은 쪽을 쓴다. */

export function mergeCart(local: StoredCartLine[], remote: StoredCartLine[]): StoredCartLine[] {
  // 상품 id별 수량
  const merged = new Map<string, number>();
  // 서버 것과 기기 것을 차례로 넣으며 더 큰 수량을 남긴다.
  for (const line of [...remote, ...local]) merged.set(line.productId, Math.max(merged.get(line.productId) ?? 0, line.quantity));
  // 다시 줄 목록으로 바꾼다.
  return [...merged].map(([productId, quantity]) => ({ productId, quantity }));
}
/** 견적은 이 기기에서 고른 부품이 있으면 그것을, 없으면 서버에 저장한 견적을 쓴다. */

export function mergeBuild(local: StoredBuild, remote: StoredBuild | null): StoredBuild {
  // 기기에 고른 부품이 있거나 서버 견적이 없으면 기기 것, 아니면 서버 것
  return Object.keys(local.parts).length > 0 || !remote ? local : remote;
}
