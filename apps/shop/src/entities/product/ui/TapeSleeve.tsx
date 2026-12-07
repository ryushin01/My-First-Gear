// 분류(채널) 조회 함수와 상품 타입
import { channelOf, getCategory, type Product } from "@mfg/catalog";
// 상품 그림 컴포넌트
import { GearArt } from "@mfg/gear-art";
// 영문 이름 표시
import { EnglishName } from "./ProductNames";
/** HUD 신호 카드처럼 꾸민 상품 커버. 장식 요소라 텍스트 정보는 캐러셀 캡션이 따로 전한다. */

export function TapeSleeve({ product }: { product: Product }) {
  // 상품의 분류
  const category = getCategory(product.categoryId);
  // 강조색
  const accent = product.art.accent;

  return (
    // 카드 크기에 맞춰 글자가 커지고 작아지게 하는 컨테이너 쿼리 기준
    <div className="w-full [container-type:inline-size]">
      <div
        // 3:4.3 비율의 카드
        className="tape-sleeve hud-frame relative flex aspect-[3/4.3] w-full flex-col overflow-hidden border border-white/20 bg-[#070707] p-[6%] text-cream"
        // 강조색을 CSS 변수로 넘긴다.
        style={{ "--accent": accent } as React.CSSProperties}
      >
        <div
          // 위쪽 줄: 신호 이름과 채널 번호(장식이라 숨김)
          aria-hidden="true"
          className="flex items-center justify-between border-b border-[var(--accent)]/60 pb-[3%] font-mono text-[clamp(8px,1.6cqi,11px)] uppercase text-[var(--accent)]"
        >
          <span>MFG Signal</span>
          <span>CH {channelOf(product.categoryId)}</span>
        </div>
        {/* 가운데 그림 영역 */}
        <div className="relative mt-[5%] grid flex-1 place-items-center border border-[var(--accent)]/70 bg-black/50 text-cream">
          {/* 상품 그림(첫 화면 큰 그림이라 바로 받는다) */}
          <GearArt slug={product.slug} className="h-[86%] w-[86%]" priority />
        </div>
        {/* 상품 이름(두 줄까지) */}
        <p className="mt-[5%] line-clamp-2 font-display text-[clamp(18px,11cqi,46px)] leading-[0.95] text-cream">{product.name}</p>
        {/* 영문 이름(장식 중복이라 숨김) */}
        <EnglishName product={product} aria-hidden="true" className="mt-[2%] truncate font-mono text-[clamp(8px,1.6cqi,11px)] text-label" />
        {/* 아래 줄: 분류 코드, 출시 연도(없으면 V), MFG 표시 */}
        <div aria-hidden="true" className="mt-[4%] flex items-center justify-between font-mono text-[clamp(8px,1.4cqi,10px)] uppercase text-label">
          <span className="bg-cream px-1 text-ink">{category.code}</span>
          <span>{product.releasedAt?.slice(0, 4) ?? "V"}</span>
          <span className="border border-current px-1.5">MFG</span>
        </div>
      </div>
    </div>
  );
}
