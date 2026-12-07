// 호환성 검사 함수와 관련 타입
import { checkBuild, type Build, type BuildIssue, type PartKind, type Product } from "@mfg/catalog";
/** 한 PC에 하나만 들어가는 부품 (SSD, 메모리는 여러 개를 함께 쓸 수 있다) */

const SINGLE: PartKind[] = ["cpu", "mainboard", "gpu", "psu", "case", "cooler"];

/** 검사 결과: 호환 문제 목록, 중복 부품 종류, PC 부품 종류 수 */
export type CartCompat = { issues: BuildIssue[]; duplicates: PartKind[]; partCount: number };
/**
 * 장바구니에 담긴 PC 부품끼리 호환성을 다시 검사한다.
 * 견적에서 담은 뒤 부품을 빼거나 바꿔도 맞는지 알려 주려는 것이다. 부품이 두 종류 이상일 때만 본다.
 */

export function cartCompat(products: Product[]): CartCompat {
  // 종류별로 하나씩 모은 견적
  const build: Build = {};
  // 종류별로 몇 개 담았는지
  const seen = new Map<PartKind, number>();
  // 담긴 상품마다
  for (const product of products) {
    // PC 부품이 아니면 건너뛰고
    const part = product.compat?.part;
    if (!part) continue;
    // 종류별 개수를 센다.
    seen.set(part, (seen.get(part) ?? 0) + 1);
    // 같은 종류가 여러 개면 처음 것으로 견적을 만든다.
    if (!build[part]) build[part] = product;
  }
  // 담긴 PC 부품 종류 수
  const partCount = Object.keys(build).length;
  // 하나만 들어가는데 둘 이상 담긴 종류
  const duplicates = SINGLE.filter((part) => (seen.get(part) ?? 0) > 1);
  // 종류가 두 개 이상일 때만 호환성을 검사한다.
  return { issues: partCount >= 2 ? checkBuild(build) : [], duplicates, partCount };
}
