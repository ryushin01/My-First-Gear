// 폼 상태를 쓰는 클라이언트 컴포넌트
"use client";

// 링크
import Link from "next/link";
// 화면 이동 훅
import { useRouter } from "next/navigation";
// 상태 훅과 폼 이벤트 타입
import { useState, type FormEvent } from "react";
// 예산·용도 목록, 칸 목록, 가격 표시, 값 검사, 추천 함수와 타입
import { budgets, buildSlots, formatPrice, isOneOf, purposes, recommendBuild, type Purpose, type Recommendation } from "@mfg/catalog";
// 상품 그림
import { GearArt } from "@mfg/gear-art";
// 견적을 통째로 바꾸는 함수
import { replaceBuild } from "@/entities/build";
// 판매 정보가 반영된 카탈로그 읽기 훅
import { useCatalog } from "@/entities/product";

/** 용도 값 목록 */
const purposeValues = purposes.map((purpose) => purpose.value);

/** 예산과 용도를 고르면 호환되는 구성을 추천하고, 그대로 PC 견적으로 가져간다. */
export function QuickBuild() {
  // 판매 정보가 반영된 카탈로그
  const catalog = useCatalog();
  // 화면 이동 도구
  const router = useRouter();
  // 추천 결과(처음에는 없음)
  const [result, setResult] = useState<{ rec: Recommendation | null; budget: number; purpose: Purpose } | null>(null);

  // "추천 받기"를 누르면
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // 폼 값에서
    const data = new FormData(event.currentTarget);
    // 예산과
    const budget = Number(data.get("budget"));
    // 용도를 읽는다.
    // 라디오 값만 오지만, 바깥에서 온 값이므로 목록에 없으면 첫 용도로 본다.
    const picked = data.get("purpose");
    const purpose = isOneOf(purposeValues, picked) ? picked : purposeValues[0];
    // 추천 구성을 계산해 결과로 둔다.
    setResult({ rec: recommendBuild(budget, purpose, catalog), budget, purpose });
  }

  // 이 구성으로 PC 견적을 시작한다.
  function startBuild(rec: Recommendation) {
    // 부품 종류별 상품 id 목록을 만들어
    const parts = Object.fromEntries(Object.entries(rec.build).map(([part, p]) => [part, p!.id]));
    // 견적 저장소를 바꾸고(조립 서비스는 기본으로 켠다)
    replaceBuild({ parts, services: ["svc-assembly"] });
    // PC 견적 화면으로 간다.
    router.push("/build");
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[320px_minmax(0,1fr)]">
      {/* 입력 폼: 예산 라디오(기본은 세 번째)와 용도 라디오(기본은 첫째) */}
      <form onSubmit={onSubmit} className="flex flex-col gap-6">
        <fieldset className="flex flex-col gap-2">
          <legend className="mono-label mb-2">[Budget] 부품 예산</legend>
          {budgets.map((b, i) => (
            <label key={b.value} className="inline-flex min-h-8 cursor-pointer items-center gap-3">
              <input type="radio" name="budget" value={b.value} defaultChecked={i === 2} className="size-4 accent-[#ff3131]" />
              {b.label} 이하
            </label>
          ))}
        </fieldset>
        <fieldset className="flex flex-col gap-2">
          <legend className="mono-label mb-2">[Purpose] 용도</legend>
          {purposes.map((p, i) => (
            <label key={p.value} className="flex cursor-pointer items-start gap-3">
              <input type="radio" name="purpose" value={p.value} defaultChecked={i === 0} className="mt-1 size-4 accent-[#ff3131]" />
              <span className="flex flex-col">
                <span>{p.label}</span>
                <span className="text-xs text-mute-200">{p.description}</span>
              </span>
            </label>
          ))}
        </fieldset>
        <button type="submit" className="min-h-12 rounded-md bg-cream px-6 font-medium text-ink hover:bg-white">
          추천 받기
        </button>
      </form>

      {/* 추천 결과 영역(aria-live): 바뀌면 보조기기가 읽는다. */}
      <section aria-label="추천 결과" aria-live="polite" className="flex flex-col gap-4">
        {/* 처음에는 안내 문구 */}
        {!result && <p className="text-mute-200">예산과 용도를 고르면 재고가 있는 부품 중 호환되는 구성을 골라 드립니다.</p>}
        {/* 구성을 찾지 못했으면 예산을 늘리라고 안내 */}
        {result && !result.rec && (
          <p className="text-brand">{formatPrice(result.budget)} 안에서 호환되는 구성을 찾지 못했습니다. 예산을 늘려 보세요.</p>
        )}
        {/* 추천이 있으면 용도와 총액, 칸별 상품 목록 */}
        {result?.rec && (
          <>
            <p className="font-display text-3xl">
              {purposes.find((p) => p.value === result.purpose)?.label}용 · {formatPrice(result.rec.total)}
            </p>
            <ul className="flex flex-col gap-2">
              {/* 칸마다 그림, 이름(상품 링크), 가격. 상품이 없으면 내장 그래픽 안내 */}
              {buildSlots.map((slot) => {
                const product = result.rec!.build[slot.part];
                return (
                  <li key={slot.part} className="grid grid-cols-[48px_1fr_auto] items-center gap-3 rounded-lg border border-white/10 p-2">
                    <span className="grid size-12 place-items-center rounded bg-black/40 text-cream">
                      {product ? <GearArt slug={product.slug} className="size-10" /> : <span className="font-mono text-[11px] text-label">—</span>}
                    </span>
                    <span className="flex flex-col">
                      <span className="font-mono text-[11px] uppercase text-label">[{slot.label}]</span>
                      {product ? (
                        <Link href={`/product/${product.slug}`} className="hover:underline">
                          {product.name}
                        </Link>
                      ) : (
                        <span className="text-mute-200">내장 그래픽 사용</span>
                      )}
                    </span>
                    <span className="font-mono text-sm tabular-nums">{product ? formatPrice(product.price) : ""}</span>
                  </li>
                );
              })}
            </ul>
            {/* 이 구성으로 PC 견적을 시작하는 버튼 */}
            <button
              type="button"
              onClick={() => startBuild(result.rec!)}
              className="min-h-12 w-fit rounded-md border border-cream px-6 hover:bg-cream hover:text-ink"
            >
              이 구성으로 PC 견적 시작
            </button>
          </>
        )}
      </section>
    </div>
  );
}
