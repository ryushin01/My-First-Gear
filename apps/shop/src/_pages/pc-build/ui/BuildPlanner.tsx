// 폼·주소를 쓰는 클라이언트 컴포넌트
"use client";

// 링크
import Link from "next/link";
// 주소의 쿼리 읽기 훅
import { useSearchParams } from "next/navigation";
// 상태·효과·고유 id 훅
import { useEffect, useId, useState } from "react";
// 조립 서비스, 견적 칸, 합계·호환성·전력 계산 함수와 부품 종류 타입
import { assemblyServices, buildSlots, buildTotal, checkBuild, estimateWatts, formatPrice, recommendedWatts, type PartKind } from "@mfg/catalog";
// 장바구니 담기
import { addToCart } from "@/entities/cart";
// 판매 정보가 반영된 카탈로그 읽기 훅
import { useCatalog } from "@/entities/product";
// 견적 저장소 함수와 훅
import {
  applySharedBuild,
  clearPart,
  decodeBuild,
  dismissPreviousBuild,
  encodeBuild,
  resetBuild,
  restorePreviousBuild,
  selectPart,
  toBuild,
  toggleService,
  useBuildState,
  usePreviousBuild,
} from "@/entities/build";
// 회원 이름 훅
import { useMemberName } from "@/entities/member";
// 정적 데모 여부
import { STATIC_DEMO } from "@/shared/config";
// 서버 액션 호출 도우미, 링크 복사, 중복 제출 잠금
import { callAction, copyLink, useSubmitLock } from "@/shared/lib";
// 칸·공유 안내 컴포넌트
import { PlannerSlot, SharedNotice } from "@/widgets/gear-planner";
// 견적 저장 서버 액션
import { saveBuildAction } from "../api/actions";
// 부품 고르기 대화 상자
import { PartPicker } from "./PartPicker";

/** PC 견적 플래너: 칸마다 부품을 고르고, 호환성을 확인하고, 담거나 저장·공유한다. */
export function BuildPlanner() {
  // 고른 견적과 공유받기 전의 견적
  const state = useBuildState();
  const previous = usePreviousBuild();
  // 판매 정보가 반영된 카탈로그
  const catalog = useCatalog();
  // 주소의 쿼리
  const params = useSearchParams();
  // 고르는 중인 칸(대화 상자가 열려 있는지)
  // 닫힌 뒤에도 dialog를 남겨 두어야 브라우저가 열기 전 버튼으로 초점을 돌려준다.
  const [picking, setPicking] = useState<PartKind | null>(null);
  const [pickerPart, setPickerPart] = useState<PartKind | null>(null);
  // 안내 문구
  const [notice, setNotice] = useState("");
  // 회원 이름(로그인했을 때만 견적 저장이 보인다)
  const memberName = useMemberName();
  // 구역 id 접두사(고정 id를 쓰지 않는다)
  const uid = useId();
  // 저장 중복 제출 잠금과 저장 중 상태
  const saveLock = useSubmitLock();
  const [saving, setSaving] = useState(false);
  // 공유 주소(마이페이지 "불러오기" 포함)로 들어오면 그 견적을 불러온다. 고르던 견적이 다르면 되돌릴 수 있게 남겨 두고,
  // 새로 고칠 때 다시 덮어쓰지 않도록 주소에서 공유 값을 지운다.

  const shared = params.get("b");
  useEffect(() => {
    if (!shared) return;
    const decoded = decodeBuild(shared);
    if (decoded) applySharedBuild(decoded);
    window.history.replaceState(null, "", "/build");
  }, [shared]);

  // 상태를 상품으로 풀어 호환성 문제를 검사한다.
  const build = toBuild(state, catalog);
  const issues = checkBuild(build);
  // 오류만 모으고
  const errors = issues.filter((issue) => issue.level === "error");
  // 고른 칸 수,
  const filled = buildSlots.filter((slot) => build[slot.part]).length;
  // 아직 고르지 않은 필수 칸,
  const missingRequired = buildSlots.filter((slot) => slot.required && !build[slot.part]);
  // 부품 합계,
  const partsTotal = buildTotal(build);
  // 조립을 맡기는지,
  const assembling = state.services.includes("svc-assembly");
  // 서비스 합계(조립을 맡길 때만)를 계산한다.
  const servicesTotal = assembling ? assemblyServices.filter((s) => state.services.includes(s.id)).reduce((sum, s) => sum + s.price, 0) : 0;
  const pickingSlot = buildSlots.find((slot) => slot.part === pickerPart);
  // 담을 수 있는 조건: 필수 부품이 모두 있고 호환 오류가 없어야 한다.
  const canOrder = missingRequired.length === 0 && errors.length === 0;

  // 공유 주소를 복사한다.
  // 공유 주소는 메신저 미리보기에 이 견적의 그림을 보여 주고 열면 견적 화면으로 넘어간다(/share/build).
  async function share() {
    setNotice(await copyLink(`${window.location.origin}${STATIC_DEMO ? "" : "/share"}/build?b=${encodeURIComponent(encodeBuild(state))}`, "견적"));
  }

  // 견적을 회원 마이페이지에 저장한다(중복 제출을 막는다).
  async function save(name: string) {
    if (!saveLock.tryLock()) return;
    setSaving(true);
    const result = await callAction(() => saveBuildAction(name, encodeBuild(state), partsTotal + servicesTotal));
    setSaving(false);
    saveLock.release();
    setNotice(result.message);
  }

  // 고른 부품(과 조립 서비스)을 모두 장바구니에 담는다.
  function addAllToCart() {
    Object.values(build).forEach((product) => product && addToCart(product.id));
    if (assembling) state.services.forEach((id) => addToCart(id));
    setNotice("견적의 부품과 조립 서비스를 장바구니에 담았습니다.");
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
      {/* 왼쪽: 칸 목록 */}
      <section aria-labelledby={`${uid}slots`} className="flex flex-col gap-4">
        {/* 공유받았다면 되돌리기 안내를 보인다. */}
        {previous && <SharedNotice what="견적" onRestore={restorePreviousBuild} onDismiss={dismissPreviousBuild} />}
        <div className="flex items-center justify-between gap-4">
          <h2 id={`${uid}slots`} className="mono-label">
            {/* 칸 수와 고른 칸 표시(| 또는 -) */}
            [Parts · {filled} / {buildSlots.length}]
          </h2>
          <div aria-hidden="true" className="flex gap-0.5 font-mono text-sm text-label">
            {buildSlots.map((slot) => (
              <span key={slot.part} className={build[slot.part] ? "text-cream" : undefined}>
                {build[slot.part] ? "|" : "-"}
              </span>
            ))}
          </div>
        </div>
        {/* 칸마다 고른 부품, 호환성 문제, 고르기·빼기 */}
        <ol className="flex flex-col gap-2">
          {buildSlots.map((slot, i) => {
            const product = build[slot.part];
            const slotIssues = issues.filter((issue) => issue.parts.includes(slot.part));
            return (
              <PlannerSlot
                key={slot.part}
                index={i}
                label={slot.label}
                optional={!slot.required}
                product={product}
                emptyText="부품을 골라 주세요"
                issues={slotIssues}
                errorPrefix="호환 안 됨: "
                // 고르기를 누르면 칸을 기억하고 대화 상자를 연다.
                onPick={() => {
                  setPickerPart(slot.part);
                  setPicking(slot.part);
                }}
                onClear={() => clearPart(slot.part)}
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

        {/* 예상 소비 전력, 권장 파워, 부품·서비스 합계, 총액 */}
        <dl className="grid grid-cols-[1fr_auto] gap-y-2 font-mono text-sm tabular-nums">
          <dt className="text-mute-200">예상 소비 전력</dt>
          <dd>{estimateWatts(build)}W</dd>
          <dt className="text-mute-200">권장 파워</dt>
          <dd>{recommendedWatts(build)}W 이상</dd>
          <dt className="text-mute-200">부품 합계</dt>
          <dd>{formatPrice(partsTotal)}</dd>
          <dt className="text-mute-200">조립 서비스</dt>
          <dd>{formatPrice(servicesTotal)}</dd>
          <dt className="border-t border-white/10 pt-2 text-cream">총액</dt>
          <dd className="border-t border-white/10 pt-2 text-lg text-cream">{formatPrice(partsTotal + servicesTotal)}</dd>
        </dl>

        {/* 조립 서비스 체크 목록(조립을 맡기지 않으면 다른 서비스는 선택할 수 없다) */}
        <fieldset className="flex flex-col gap-2">
          <legend className="mono-label mb-2">[Assembly]</legend>
          {assemblyServices.map((service) => {
            const disabled = !service.required && !assembling;
            return (
              <label
                key={service.id}
                className="flex cursor-pointer items-start gap-3 text-sm aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
                aria-disabled={disabled || undefined}
              >
                <input
                  type="checkbox"
                  className="mt-0.5 size-4 accent-[#ff3131]"
                  checked={state.services.includes(service.id) && (service.required || assembling)}
                  disabled={disabled}
                  onChange={(event) => toggleService(service.id, event.target.checked)}
                />
                <span className="flex flex-col">
                  <span>
                    {service.required ? "조립 맡기기" : service.name} · <span className="font-mono tabular-nums">{formatPrice(service.price)}</span>
                  </span>
                  <span className="text-xs text-mute-200">{service.description}</span>
                </span>
              </label>
            );
          })}
        </fieldset>

        {/* 문제·필수 부품 누락·준비 완료 안내(role="status") */}
        <div role="status" className="flex flex-col gap-1 text-sm">
          {errors.length > 0 && <p className="text-brand">호환 문제 {errors.length}건을 먼저 해결해 주세요.</p>}
          {missingRequired.length > 0 && (
            <p className="text-mute-200">아직 고르지 않은 필수 부품: {missingRequired.map((s) => s.label).join(", ")}</p>
          )}
          {canOrder && <p className="text-[#3cb371]">호환성 확인을 마쳤습니다. 주문할 수 있습니다.</p>}
        </div>

        {/* 견적 전체 장바구니 담기(조건이 맞을 때만) */}
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={addAllToCart}
            disabled={!canOrder}
            className="min-h-12 rounded-md bg-cream px-6 font-medium text-ink hover:bg-white disabled:cursor-not-allowed disabled:bg-mute-200/40 disabled:text-ink/70"
          >
            견적 전체 장바구니 담기
          </button>
          <div className="grid grid-cols-2 gap-2">
            {/* 로그인한 회원에게는 견적 이름 입력과 저장 버튼을 보인다. */}
            {memberName && (
              <form
                className="col-span-2 flex gap-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  save(String(new FormData(event.currentTarget).get("buildName") ?? ""));
                }}
              >
                <label htmlFor={`${uid}buildName`} className="sr-only">
                  견적 이름
                </label>
                <input
                  id={`${uid}buildName`}
                  name="buildName"
                  defaultValue="내 견적"
                  maxLength={40}
                  className="min-h-11 min-w-0 flex-1 rounded-md border border-white/20 bg-black/30 px-3 text-sm"
                />
                <button
                  type="submit"
                  disabled={filled === 0 || saving}
                  className="min-h-11 shrink-0 rounded-md border border-white/30 px-3 text-sm hover:border-white disabled:opacity-50"
                >
                  {saving ? "저장 중…" : "견적 저장"}
                </button>
              </form>
            )}
            {/* 견적 주소 복사와 처음부터(고른 것이 있을 때만) */}
            <button
              type="button"
              onClick={share}
              disabled={filled === 0}
              className="min-h-11 rounded-md border border-white/30 text-sm hover:border-white disabled:opacity-50"
            >
              견적 주소 복사
            </button>
            <button
              type="button"
              onClick={resetBuild}
              disabled={filled === 0}
              className="min-h-11 rounded-md border border-white/30 text-sm hover:border-white disabled:opacity-50"
            >
              처음부터
            </button>
          </div>
          {/* 서버가 있을 때만 견적 공유 이미지를 새 창으로 볼 수 있다. */}
          {filled > 0 && !STATIC_DEMO && (
            <a
              href={`/api/og/build?b=${encodeURIComponent(encodeBuild(state))}`}
              target="_blank"
              rel="noopener"
              className="inline-flex min-h-11 items-center justify-center rounded-md border border-white/30 text-sm hover:border-white"
            >
              견적 이미지 보기<span className="sr-only"> (새 창)</span>
            </a>
          )}
          {/* 결과 안내와 장바구니 링크 */}
          <p role="status" className="min-h-5 break-all text-sm text-mute-100">
            {notice}
            {notice.startsWith("견적의") && (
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

      {/* 고르는 칸이 있으면 부품 고르기 대화 상자를 그린다. */}
      {pickingSlot && (
        <PartPicker
          part={pickingSlot.part}
          label={pickingSlot.label}
          build={build}
          open={picking !== null}
          onClose={() => setPicking(null)}
          // 부품을 고르면 칸에 넣고 대화 상자를 닫는다.
          onSelect={(id) => {
            selectPart(pickingSlot.part, id);
            setPicking(null);
          }}
        />
      )}
    </div>
  );
}
