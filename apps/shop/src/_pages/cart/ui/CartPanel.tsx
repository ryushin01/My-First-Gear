// 장바구니 저장소를 읽는 클라이언트 컴포넌트
"use client";

// 링크
import Link from "next/link";
// 고유 id 훅
import { useId } from "react";
// 무료 배송 기준과 가격 표시 형식
import { FREE_SHIPPING_FROM, formatPrice } from "@mfg/catalog";
// 상품 그림
import { GearArt } from "@mfg/gear-art";
// 담기·빼기·수량 바꾸기와 요약 훅
import { removeFromCart, setQuantity, useCartSummary } from "@/entities/cart";
// PC 부품 호환성 재검사
import { cartCompat } from "../model/cartCompat";
// 호환성 안내
import { CartCompatNotice } from "./CartCompatNotice";

/** 장바구니 화면 */
export function CartPanel() {
  // 담긴 줄, 소계, 배송비, 합계
  const { lines, subtotal, shipping, total } = useCartSummary();
  // 합계 구역 id(고정 id를 쓰지 않는다)
  const summaryId = useId();

  // 비어 있으면 안내와 둘러보기 링크만 보인다.
  if (lines.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 py-24 text-center">
        <p className="mono-label">[No signal]</p>
        <p className="text-mute-100">장바구니가 비어 있습니다.</p>
        <Link href="/gear" className="inline-flex min-h-11 items-center rounded-md bg-cream px-5 text-ink hover:bg-white">
          기어 둘러보기
        </Link>
      </div>
    );
  }

  // PC 부품끼리 호환성을 다시 검사한다.
  const compat = cartCompat(lines.flatMap((line) => (line.product ? [line.product] : [])));

  return (
    // 왼쪽 줄 목록, 오른쪽 합계
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="flex flex-col gap-4">
        {/* 호환성 안내(문제가 있을 때만 보임) */}
        <CartCompatNotice compat={compat} />
        <ul className="flex flex-col gap-2">
          {/* 줄마다 그림, 이름, 수량, 금액, 삭제 */}
          {lines.map((line) => {
            // 수량 칸 id(줄마다 다르게)
            const qtyId = `qty-${line.id}`;
            // 수량 한도: 서비스는 1개, 상품은 재고만큼(최소 1)
            const max = line.kind === "service" ? 1 : Math.max(1, line.stock ?? 1);
            return (
              <li
                key={line.id}
                className="grid grid-cols-[64px_1fr] items-center gap-4 rounded-lg border border-white/10 p-3 sm:grid-cols-[64px_1fr_auto_auto]"
              >
                <div className="grid size-16 place-items-center rounded-md bg-black/40 text-cream">
                  {/* 상품은 그림, 서비스는 "SVC" 표시 */}
                  {line.product ? (
                    <GearArt slug={line.product.slug} className="size-14" />
                  ) : (
                    <span className="font-mono text-[11px] text-label">SVC</span>
                  )}
                </div>
                <div className="flex min-w-0 flex-col">
                  {/* 상품이면 상세 링크, 서비스면 글자 */}
                  {line.slug ? (
                    <Link href={`/product/${line.slug}`} className="hover:underline">
                      {line.name}
                    </Link>
                  ) : (
                    <span>{line.name}</span>
                  )}
                  <span className="font-mono text-sm tabular-nums text-mute-200">{formatPrice(line.price)}</span>
                </div>
                {/* 수량 입력: 숫자만, 한도를 넘지 않게 줄여 저장한다. */}
                <div className="flex items-center gap-2">
                  <label htmlFor={qtyId} className="text-sm text-mute-200">
                    수량
                  </label>
                  <input
                    id={qtyId}
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={max}
                    value={line.quantity}
                    onChange={(event) => {
                      const value = Number(event.target.value);
                      if (Number.isFinite(value) && value >= 1) setQuantity(line.id, Math.min(value, max));
                    }}
                    className="min-h-11 w-16 rounded-md border border-white/20 bg-black/30 px-2 text-center tabular-nums"
                  />
                </div>
                {/* 줄 금액과 삭제 버튼(보조기기에는 상품 이름을 덧붙여 읽힌다) */}
                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <span className="font-mono tabular-nums">{formatPrice(line.price * line.quantity)}</span>
                  <button type="button" onClick={() => removeFromCart(line.id)} className="min-h-11 px-2 text-sm text-mute-200 hover:text-cream">
                    삭제<span className="sr-only">: {line.name}</span>
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      {/* 합계 구역: 상품 합계, 배송비(무료 가능), 결제 예정 금액 */}
      <aside aria-labelledby={summaryId} className="flex flex-col gap-4 lg:sticky lg:top-40 lg:self-start">
        <h2 id={summaryId} className="mono-label">
          [Total]
        </h2>
        <dl className="grid grid-cols-[1fr_auto] gap-y-2 font-mono text-sm tabular-nums">
          <dt className="text-mute-200">상품 합계</dt>
          <dd>{formatPrice(subtotal)}</dd>
          <dt className="text-mute-200">배송비</dt>
          <dd>{shipping === 0 ? "무료" : formatPrice(shipping)}</dd>
          <dt className="border-t border-white/10 pt-2">결제 예정 금액</dt>
          <dd className="border-t border-white/10 pt-2 text-lg">{formatPrice(total)}</dd>
        </dl>
        {/* 무료 배송 기준 안내 */}
        <p className="text-xs text-mute-200">{formatPrice(FREE_SHIPPING_FROM)} 이상 주문하면 배송비가 무료입니다.</p>
        {/* 결제 화면으로 가는 링크 */}
        <Link
          href="/checkout"
          className="inline-flex min-h-12 items-center justify-center rounded-md bg-cream px-6 font-medium text-ink hover:bg-white"
        >
          주문하기
        </Link>
      </aside>
    </div>
  );
}
