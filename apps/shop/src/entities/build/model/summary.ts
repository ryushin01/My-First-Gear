// 칸 목록, 상품·서비스 조회 함수와 타입
import { buildSlots, getProductById, getService, type AssemblyService, type Product } from "@mfg/catalog";
// 견적 주소 풀기
import { decodeBuild } from "./codec";

/** 견적 요약: 칸 이름별 상품, 서비스 목록, 조립 여부, 총액 */
export type BuildSummary = {
  rows: { slot: string; product: Product }[];
  services: AssemblyService[];
  assembling: boolean;
  total: number;
};

/**
 * 공유 주소의 견적(`/build?b=`)을 칸 순서대로 풀고 총액을 낸다. 공유 이미지와 미리보기 제목이 같은 값을 쓴다.
 * 조립 서비스는 기본 조립을 골랐을 때만 더한다(견적 화면과 같다). 읽을 수 없는 값이면 null
 */
export function summarizeBuild(encoded: string, catalog: Product[]): BuildSummary | null {
  // 주소 값은 500자까지만 읽고 푼다.
  const state = decodeBuild(encoded.slice(0, 500));
  // 읽을 수 없으면 null
  if (!state) return null;
  // 칸 순서대로 고른 상품을 모은다.
  const rows = buildSlots.flatMap((slot) => {
    const id = state.parts[slot.part];
    // 판매 정보를 반영한 카탈로그에서 상품을 찾는다.
    const product = id ? getProductById(id, catalog) : undefined;
    // 있는 칸만 담는다.
    return product ? [{ slot: slot.label, product }] : [];
  });
  // 조립 서비스를 골랐는지
  const assembling = state.services.includes("svc-assembly");
  // 조립을 골랐을 때만 서비스를 더한다.
  const services = assembling ? state.services.flatMap((id) => getService(id) ?? []) : [];
  // 총액 = 부품 가격 합 + 서비스 가격 합
  const total = rows.reduce((sum, r) => sum + r.product.price, 0) + services.reduce((sum, s) => sum + s.price, 0);
  return { rows, services, assembling, total };
}
