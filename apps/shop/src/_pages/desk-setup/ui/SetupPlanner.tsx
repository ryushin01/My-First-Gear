// 클라이언트 컴포넌트
"use client";

// 링크
import Link from "next/link";
// 주소의 쿼리 읽기 훅
import { useSearchParams } from "next/navigation";
// 상태·효과·고유 id 훅
import { useEffect, useId, useState } from "react";
// 셋업 검사·인코딩·총액 함수와 타입
import { checkSetup, decodeSetup, encodeSetup, formatPrice, setupSlots, setupTotal, toSetup, type SetupSlotId } from "@mfg/catalog";
// 장바구니 담기
import { addToCart } from "@/entities/cart";
// 판매 정보가 반영된 카탈로그 읽기 훅
import { useCatalog } from "@/entities/product";
// 정적 데모 여부
import { STATIC_DEMO } from "@/shared/config";
// 링크 복사
import { copyLink } from "@/shared/lib";
// 칸·공유 안내 컴포넌트
import { PlannerSlot, SharedNotice } from "@/widgets/gear-planner";
// 셋업 저장소 함수와 훅
import {
  applySharedSetup,
  clearSetupItem,
  dismissPreviousSetup,
  pickSetupItem,
  resetSetup,
  restorePreviousSetup,
  usePreviousSetup,
  useSetupState,
} from "../model/setupStore";
// 상품 고르기 대화 상자
import { SetupPicker } from "./SetupPicker";

/** 데스크 셋업 플래너: 칸마다 장비를 고르고, 맞는지 확인하고, 담거나 공유한다. */
export function SetupPlanner() {
  // 고른 셋업과 공유받기 전의 셋업
  const state = useSetupState();
  // 판매 정보가 반영된 카탈로그
  const previous = usePreviousSetup();
  // 주소의 쿼리
  const catalog = useCatalog();
  // 구역 id 접두사(고정 id를 쓰지 않는다)
  const params = useSearchParams();
  // 고르는 중인 칸(대화 상자가 열려 있는지)
  const uid = useId();
  // 닫힌 뒤에도 dialog를 남겨 두어야 브라우저가 열기 전 버튼으로 초점을 돌려준다.
  const [picking, setPicking] = useState<SetupSlotId | null>(null);
  const [pickerSlot, setPickerSlot] = useState<SetupSlotId | null>(null);
  // 안내 문구
  const [notice, setNotice] = useState("");

  // 주소의 s(공유받은 셋업)
  const shared = params.get("s");
  // 공유 값이 있으면 한 번 적용하고
  useEffect(() => {
    if (!shared) return;
    const decoded = decodeSetup(shared);
    // 읽을 수 있을 때만 적용한다.
    // 새로고침할 때 다시 덮어쓰지 않도록 주소에서 공유 값을 지운다.
    if (decoded) applySharedSetup(decoded);
    window.history.replaceState(null, "", "/setup");
  }, [shared]);

  // 상태를 상품으로 풀어
  const setup = toSetup(state, catalog);
  // 호환성 문제를 검사하고
  const issues = checkSetup(setup);
  // 오류만 모은다.
  const errors = issues.filter((issue) => issue.level === "error");
  // 고른 칸 수
  const filled = setupSlots.filter((slot) => setup[slot.id]).length;
  // 총액
  const total = setupTotal(setup);
  // 고르는 중인 칸의 정보
  const slotForPicker = setupSlots.find((slot) => slot.id === pickerSlot);
  // 품절 상품 목록
  const soldOut = Object.values(setup).filter((product) => product && product.stock === 0);
  // 담을 수 있는 조건: 하나 이상 골랐고 오류와 품절이 없어야 한다.
  const canOrder = filled > 0 && errors.length === 0 && soldOut.length === 0;

  // 공유 주소를 복사한다.
  // 공유 주소는 메신저 미리보기에 이 셋업의 그림을 보여 주고 열면 셋업 화면으로 넘어간다(/share/setup).
  async function share() {
    setNotice(await copyLink(`${window.location.origin}${STATIC_DEMO ? "" : "/share"}/setup?s=${encodeURIComponent(encodeSetup(state))}`, "셋업"));
  }

  // 고른 장비를 모두 장바구니에 담는다.
  function addAllToCart() {
    Object.values(setup).forEach((product) => product && addToCart(product.id));
    setNotice("셋업의 장비를 장바구니에 담았습니다.");
  }

  return (
    // 왼쪽: 칸 목록
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
      <section aria-labelledby={`${uid}slots`} className="flex flex-col gap-4">
        {/* 공유받았다면 되돌리기 안내를 보인다. */}
        {previous && <SharedNotice what="셋업" onRestore={restorePreviousSetup} onDismiss={dismissPreviousSetup} />}
        <h2 id={`${uid}slots`} className="mono-label">
          [Desk Setup · {filled} / {setupSlots.length}]
        </h2>
        <ol className="flex flex-col gap-2">
          {/* 칸마다 고른 장비, 호환성 문제, 고르기·빼기 */}
          {setupSlots.map((slot, i) => {
            const product = setup[slot.id];
            const slotIssues = issues.filter((issue) => issue.slots.includes(slot.id));
            return (
              <PlannerSlot
                key={slot.id}
                index={i}
                label={slot.label}
                product={product}
                emptyText="고르지 않음"
                issues={slotIssues}
                errorPrefix="맞지 않음: "
                // 고르기를 누르면 칸을 기억하고 대화 상자를 연다.
                onPick={() => {
                  setPickerSlot(slot.id);
                  setPicking(slot.id);
                }}
                onClear={() => clearSetupItem(slot.id)}
              />
            );
          })}
        </ol>
      </section>

      {/* 오른쪽: 요약 */}
      <aside aria-labelledby={`${uid}summary`} className="flex flex-col gap-6 lg:sticky lg:top-40 lg:self-start">
        <h2 id={`${uid}summary`} className="mono-label">
          [Summary]
        </h2>
        {/* 고른 장비 수와 총액 */}
        <dl className="grid grid-cols-[1fr_auto] gap-y-2 font-mono text-sm tabular-nums">
          <dt className="text-mute-200">고른 장비</dt>
          <dd>
            {filled} / {setupSlots.length}
          </dd>
          <dt className="border-t border-white/10 pt-2 text-cream">총액</dt>
          <dd className="border-t border-white/10 pt-2 text-lg text-cream">{formatPrice(total)}</dd>
        </dl>

        {/* 문제·품절·준비 완료 안내(role="status") */}
        <div role="status" className="flex flex-col gap-1 text-sm">
          {errors.length > 0 && <p className="text-brand">맞지 않는 조합 {errors.length}건을 먼저 해결해 주세요.</p>}
          {soldOut.length > 0 && <p className="text-brand">품절 상품: {soldOut.map((p) => p?.name).join(", ")}</p>}
          {canOrder && <p className="text-[#3cb371]">조합 확인을 마쳤습니다. 한 번에 담을 수 있습니다.</p>}
        </div>

        <div className="flex flex-col gap-2">
          {/* 셋업 전체 장바구니 담기(조건이 맞을 때만) */}
          <button
            type="button"
            onClick={addAllToCart}
            disabled={!canOrder}
            className="min-h-12 rounded-md bg-cream px-6 font-medium text-ink hover:bg-white disabled:cursor-not-allowed disabled:bg-mute-200/40 disabled:text-ink/70"
          >
            셋업 전체 장바구니 담기
          </button>
          {/* 셋업 주소 복사와 처음부터(고른 것이 있을 때만) */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={share}
              disabled={filled === 0}
              className="min-h-11 rounded-md border border-white/30 text-sm hover:border-white disabled:opacity-50"
            >
              셋업 주소 복사
            </button>
            <button
              type="button"
              onClick={resetSetup}
              disabled={filled === 0}
              className="min-h-11 rounded-md border border-white/30 text-sm hover:border-white disabled:opacity-50"
            >
              처음부터
            </button>
          </div>
          {/* 결과 안내와 장바구니 링크 */}
          <p role="status" className="min-h-5 break-all text-sm text-mute-100">
            {notice}
            {notice.startsWith("셋업의") && (
              <>
                {" "}
                <Link href="/cart" className="underline">
                  장바구니로 가기
                </Link>
              </>
            )}
          </p>
        </div>
      </aside>

      {/* 고르는 칸이 있으면 상품 고르기 대화 상자를 그린다. */}
      {slotForPicker && (
        <SetupPicker
          slot={slotForPicker}
          setup={setup}
          open={picking !== null}
          onClose={() => setPicking(null)}
          // 상품을 고르면 칸에 넣고 대화 상자를 닫는다.
          onSelect={(id) => {
            pickSetupItem(slotForPicker.id, id);
            setPicking(null);
          }}
        />
      )}
    </div>
  );
}
