// 클라이언트 컴포넌트
"use client";

// 링크
import Link from "next/link";
// 상태·콜백 훅
import { useCallback, useState } from "react";
// 가격 표시, 분류 조회, 상품 타입
import { formatPrice, getCategory, type Product } from "@mfg/catalog";
// 브랜드 이름과 상품 커버
import { BrandName, TapeSleeve } from "@/entities/product";

/** 가운데 양옆으로 보이는 테이프 수 */
const VISIBLE = 2;

/**
 * VHS 테이프 캐러셀 (WAI-ARIA APG Carousel 패턴).
 * 자동으로 넘어가지 않는다. ← → 로 넘기고, 가운데 테이프에서 Enter로 상세를 연다.
 */
export function TapeCarousel({ products }: { products: Product[] }) {
  // 가운데에 있는 테이프의 번호
  const [index, setIndex] = useState(0);
  // 전체 개수
  const count = products.length;
  // 가운데 상품
  const current = products[index];

  // delta만큼 넘긴다(처음과 끝은 이어진다).
  const go = (delta: number) => setIndex((i) => (i + delta + count) % count);

  // 마우스·키보드 지름길: 캐러셀 안 어디서나 ← →로 넘기고, 옆 테이프를 누르면 그 테이프로 옮긴다.
  // 키보드로는 아래 이전·다음 버튼으로 같은 일을 하므로, 지름길은 섹션 하나에 네이티브 리스너로 단다(이벤트 위임).
  const bindShortcuts = useCallback(
    // 구역 요소가 붙을 때 리스너를 달고, 떨어질 때 해제하는 ref 콜백
    (section: HTMLElement) => {
      // AbortController 하나로 두 리스너를 한꺼번에 해제한다.
      const controller = new AbortController();
      // 왼쪽·오른쪽 화살표 키로 넘긴다.
      section.addEventListener(
        "keydown",
        (event) => {
          const delta = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
          if (delta === 0) return;
          event.preventDefault();
          setIndex((i) => (i + delta + count) % count);
        },
        { signal: controller.signal },
      );
      // 눌린 곳에서 가장 가까운 슬라이드를 찾아
      section.addEventListener(
        "click",
        (event) => {
          const slide = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-slide]") : null;
          // 슬라이드가 아니거나 이미 가운데면 무시하고
          if (!slide || slide.dataset.active === "true") return;
          event.preventDefault();
          // 그 테이프를 가운데로 옮긴다.
          setIndex(Number(slide.dataset.slide));
        },
        { signal: controller.signal },
      );
      return () => controller.abort();
    },
    [count],
  );

  return (
    // 캐러셀 구역(역할 설명 "carousel")
    <section ref={bindShortcuts} aria-roledescription="carousel" aria-label="추천 기어" className="flex w-full min-w-0 flex-col items-center gap-4">
      {/* 테이프를 겹쳐 놓는 무대(원근감을 준다) */}
      <div className="relative h-[calc(clamp(180px,22vw,300px)*1.48)] w-full overflow-x-clip [perspective:1400px]">
        {products.map((product, i) => {
          // 가운데에서 떨어진 정도(offset)를 가장 가까운 방향으로 계산한다(처음과 끝이 이어지게).
          let offset = i - index;
          if (offset > count / 2) offset -= count;
          if (offset < -count / 2) offset += count;
          // 멀리 있는 테이프는 숨긴다.
          const hidden = Math.abs(offset) > VISIBLE;
          // 가운데 테이프만 활성이다.
          const active = offset === 0;

          return (
            <div
              key={product.id}
              data-slide={i}
              data-active={active}
              // 슬라이드 하나(역할 설명 "slide")
              role="group"
              aria-roledescription="slide"
              // "번호 / 전체"라는 이름
              aria-label={`${i + 1} / ${count}`}
              // 가운데가 아닌 테이프는 보조기기에서 숨긴다.
              aria-hidden={!active}
              className="absolute left-1/2 top-0 h-full w-[clamp(180px,22vw,300px)] transition-[transform,opacity,filter] duration-500 ease-out motion-reduce:transition-none"
              style={{
                // 거리에 따라 옮기고 기울이고 뒤로 보낸다.
                transform: `translateX(calc(-50% + ${offset * 105}%)) translateZ(${active ? 0 : -160}px) rotateY(${offset * -24}deg) rotateZ(${offset * 3}deg)`,
                // 가운데는 선명하게, 옆은 흐리고 어둡게
                opacity: hidden ? 0 : active ? 1 : 0.45,
                filter: active ? "none" : "brightness(0.55)",
                zIndex: 10 - Math.abs(offset),
                cursor: active ? undefined : "pointer",
                visibility: hidden ? "hidden" : "visible",
              }}
            >
              {/* 가운데가 아니면 링크를 비활성(inert)으로 만들어 초점을 받지 못하게 한다. */}
              <Link href={`/product/${product.slug}`} inert={!active} className="block focus-visible:outline-offset-6">
                <TapeSleeve product={product} />
              </Link>
            </div>
          );
        })}
      </div>

      {/* 바뀐 상품을 알리는 캡션(live region) */}
      <div aria-live="polite" aria-atomic="true" className="flex min-h-24 flex-col items-center gap-1 text-center">
        <p className="font-mono text-xs uppercase text-label">
          {getCategory(current.categoryId).name} · <BrandName product={current} />
        </p>
        <p className="font-mono text-sm uppercase text-cream">{current.tagline}</p>
        <p className="font-mono text-xs text-mute-200 tabular-nums">
          {current.purchaseMode === "consult" ? "상담 후 구매 · " : ""}
          {formatPrice(current.price)}
        </p>
      </div>

      {/* 이전·번호·다음·재생 컨트롤 */}
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 font-mono text-xs uppercase md:gap-6">
        <button type="button" onClick={() => go(-1)} className="min-h-11 min-w-11 px-3 text-label hover:text-cream">
          {/* 이전 테이프 */}
          <span aria-hidden="true">◀◀ </span>이전<span className="sr-only md:not-sr-only"> 테이프</span>
        </button>
        {/* 번호 표시(장식이라 숨김) */}
        <span className="whitespace-nowrap tabular-nums text-label" aria-hidden="true">
          {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
        </span>
        {/* 다음 테이프 */}
        <button type="button" onClick={() => go(1)} className="min-h-11 min-w-11 px-3 text-label hover:text-cream">
          다음<span className="sr-only md:not-sr-only"> 테이프</span>
          <span aria-hidden="true"> ▶▶</span>
        </button>
        {/* 가운데 상품의 상세로 가는 링크 */}
        <Link href={`/product/${current.slug}`} className="inline-flex min-h-11 items-center px-3 text-cream hover:text-brand">
          재생<span aria-hidden="true"> ▶</span>
          <span className="sr-only">: {current.name} 상세 보기</span>
        </Link>
      </div>
      {/* 키보드 사용법 안내(넓은 화면에서만) */}
      <p className="hidden text-center font-mono text-[11px] text-label md:block">← → 키로 넘기고, 가운데 테이프에서 Enter로 엽니다.</p>
    </section>
  );
}
