// 상품 조회 함수와 부품 종류 타입
import { getProductById, type PartKind } from "@mfg/catalog";

/** 주소에 담을 수 있는 견적 모양(부품 종류별 상품 id, 서비스 id 목록) */
export type EncodableBuild = { parts: Partial<Record<PartKind, string>>; services: string[] };
/** 공유 주소에 담을 문자열. 예: cpu:p-cpu-001,gpu:p-gpu-001|svc-assembly,svc-os */

export function encodeBuild(state: EncodableBuild): string {
  // "종류:상품 id"를 쉼표로 잇고
  const parts = Object.entries(state.parts)
    .map(([part, id]) => `${part}:${id}`)
    .join(",");
  // "|" 뒤에 서비스를 쉼표로 잇는다.
  return `${parts}|${state.services.join(",")}`;
}

/** 주소 문자열을 견적으로 푼다. 쓸 수 없는 값이면 null */
export function decodeBuild(value: string): EncodableBuild | null {
  // "|"로 부품과 서비스를 나눈다.
  const [partsRaw = "", servicesRaw = ""] = value.split("|");
  const parts: EncodableBuild["parts"] = {};
  // 부품 조각마다
  for (const pair of partsRaw.split(",").filter(Boolean)) {
    const [part, id] = pair.split(":");
    // 상품이 있는지 확인하고
    const product = id ? getProductById(id) : undefined;
    // 그 상품이 이 칸(부품 종류)에 맞을 때만 받는다(주소를 손으로 고쳐도 엉뚱한 상품이 들어가지 않는다).
    if (product?.compat?.part === part) parts[part as PartKind] = id;
  }
  // 받은 부품이 하나도 없으면 null
  if (Object.keys(parts).length === 0) return null;
  // 서비스 id는 그대로 목록으로 만든다.
  return { parts, services: servicesRaw.split(",").filter(Boolean) };
}
