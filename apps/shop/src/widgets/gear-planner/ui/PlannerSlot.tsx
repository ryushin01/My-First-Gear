// 가격 표시 형식과 상품 타입
import { formatPrice, type Product } from "@mfg/catalog";
// 상품 그림
import { GearArt } from "@mfg/gear-art";

/**
 * 칸 속성
 * 0부터. 01, 02처럼 두 자리로 보여 준다.
 */
type PlannerSlotProps = {
  index: number;
  // 칸 이름
  // 꼭 고르지 않아도 되는 칸이면 라벨 뒤에 '선택'을 붙인다.
  label: string;
  optional?: boolean;
  // 고른 상품(없으면 undefined)
  // 고르지 않았을 때 보여 줄 글
  product: Pick<Product, "name" | "price" | "slug"> | undefined;
  emptyText: string;
  // 이 칸에 걸린 호환성 문제
  // 오류 앞에 붙일 말. 경고 앞에는 '주의: '를 붙인다.
  issues: readonly { level: "error" | "warning"; message: string }[];
  errorPrefix: string;
  // 고르기·빼기 동작
  onPick: () => void;
  onClear: () => void;
};

/** 견적·셋업 플래너의 칸 하나: 고른 상품, 호환성 문제, 고르기·빼기 버튼 */
export function PlannerSlot({ index, label, optional, product, emptyText, issues, errorPrefix, onPick, onClear }: PlannerSlotProps) {
  // 칸 번호를 두 자리로 만든다.
  const number = String(index + 1).padStart(2, "0");
  return (
    // 목록 항목 하나: 그림, 글, 버튼 세 칸
    <li className="grid grid-cols-[auto_1fr] items-center gap-4 rounded-lg border border-white/10 p-3 sm:grid-cols-[auto_1fr_auto]">
      {/* 왼쪽 그림 칸: 고른 상품이면 그림, 아니면 번호 */}
      <div className="grid size-16 place-items-center rounded-md bg-black/40 text-cream">
        {product ? <GearArt slug={product.slug} className="size-14" /> : <span className="font-mono text-xs text-label">{number}</span>}
      </div>
      {/* 가운데 글: 칸 이름, 상품 이름과 가격, 호환성 문제 */}
      <div className="flex min-w-0 flex-col gap-0.5">
        <p className="font-mono text-[11px] uppercase text-label">
          [{number} · {label}]{optional ? " 선택" : ""}
        </p>
        {/* 상품이 없으면 안내 글을 보인다. */}
        <p className={product ? "text-cream" : "text-mute-200"}>{product?.name ?? emptyText}</p>
        {product && <p className="font-mono text-sm tabular-nums text-mute-100">{formatPrice(product.price)}</p>}
        {/* 문제마다 한 줄: 오류는 붉게, 경고는 노랗게 보인다. */}
        {issues.map((issue) => (
          <p key={issue.message} className={issue.level === "error" ? "text-sm text-brand" : "text-sm text-[#f2c230]"}>
            {issue.level === "error" ? errorPrefix : "주의: "}
            {issue.message}
          </p>
        ))}
      </div>
      {/* 오른쪽 버튼: 고르기(이미 골랐으면 바꾸기)와 빼기 */}
      <div className="col-span-2 flex gap-2 sm:col-span-1">
        <button type="button" onClick={onPick} className="min-h-11 rounded-md border border-white/30 px-4 text-sm hover:border-white">
          {product ? "바꾸기" : "고르기"}
          {/* 보조기기에는 어느 칸인지 덧붙여 읽힌다. */}
          <span className="sr-only">: {label}</span>
        </button>
        {/* 상품이 있을 때만 빼기 버튼을 보인다. */}
        {product && (
          <button type="button" onClick={onClear} className="min-h-11 rounded-md px-3 text-sm text-mute-200 hover:text-cream">
            빼기<span className="sr-only">: {label}</span>
          </button>
        )}
      </div>
    </li>
  );
}
