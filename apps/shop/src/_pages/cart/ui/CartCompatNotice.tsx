// 링크
import Link from "next/link";
// 견적 칸 목록(부품 종류의 화면 이름)
import { buildSlots } from "@mfg/catalog";
// 호환성 검사 결과 타입
import type { CartCompat } from "../model/cartCompat";

/** 부품 종류의 화면 이름(없으면 종류 이름 그대로) */
const label = (part: string) => buildSlots.find((slot) => slot.part === part)?.label ?? part;

/** 장바구니 PC 부품의 호환성 안내. 문제가 있을 때만 보인다. */
export function CartCompatNotice({ compat }: { compat: CartCompat }) {
  // 심각한 문제(호환 안 됨)와
  const errors = compat.issues.filter((i) => i.level === "error");
  // 주의 사항을 나눈다.
  const warnings = compat.issues.filter((i) => i.level === "warning");
  // 문제도 중복도 없으면
  if (errors.length === 0 && warnings.length === 0 && compat.duplicates.length === 0) {
    // PC 부품이 두 종류 미만이면 아무것도 보이지 않고
    if (compat.partCount < 2) return null;
    // 두 종류 이상이면 문제없다는 한 줄만 보인다.
    return <p className="text-sm text-[#3cb371]">담긴 PC 부품끼리 호환성 문제가 없습니다.</p>;
  }
  return (
    // 문제가 있으면 목록으로 보인다.
    <section aria-label="PC 부품 호환성" className="flex flex-col gap-2 rounded-md border border-brand/60 p-4 text-sm">
      <p className="font-medium text-brand">담긴 PC 부품을 확인해 주세요.</p>
      <ul className="list-disc pl-5">
        {/* 호환 안 됨 */}
        {errors.map((issue) => (
          <li key={issue.message}>호환 안 됨: {issue.message}</li>
        ))}
        {/* 주의 */}
        {warnings.map((issue) => (
          <li key={issue.message} className="text-[#f2c230]">
            주의: {issue.message}
          </li>
        ))}
        {/* 한 PC에 하나만 들어가는 부품이 여러 개 담긴 경우 */}
        {compat.duplicates.map((part) => (
          <li key={part}>{label(part)}가 두 개 이상 담겨 있습니다. 한 PC에는 하나만 들어갑니다.</li>
        ))}
      </ul>
      {/* 견적 화면으로 가서 다시 맞추는 링크 */}
      <Link href="/build" className="w-fit underline">
        PC 견적에서 다시 맞춰 보기
      </Link>
    </section>
  );
}
