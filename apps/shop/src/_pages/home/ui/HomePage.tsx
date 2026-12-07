// 링크
import Link from "next/link";
// 분류 목록, 채널 번호, 추천 상품
import { categories, channelOf, featuredProducts } from "@mfg/catalog";
// 판매 정보를 반영한 카탈로그 읽기
import { getCatalog } from "@/entities/product/index.server";
// 상품 카드와 최근 본 상품
import { ProductCard, RecentlyViewed } from "@/entities/product";
// HUD 화면 틀
import { CrtScreen } from "@/widgets/crt-screen";
// 조립 장면
import { AssemblySequence } from "./AssemblySequence";
// 추천 캐러셀
import { TapeCarousel } from "./TapeCarousel";

/** 홈 화면(서버 컴포넌트) */
export async function HomePage() {
  // 판매 정보를 반영한 카탈로그를 읽는다.
  // 판매량 순으로 한 줄(4개)만 싣고 나머지는 모니터 목록에서 본다.
  const products = await getCatalog();
  const monitors = products
    .filter((p) => p.categoryId === "monitor")
    .sort((a, b) => a.salesRank - b.salesRank)
    .slice(0, 4);
  return (
    // 화면 틀 이름은 "CH 01 · HOME"
    <CrtScreen source="CH 01 · HOME">
      {/* 화면 제목(눈에는 보이지 않고 보조기기에 읽힌다). */}
      <h1 className="sr-only">My First Gear, 첫 장비를 고르는 기어 숍</h1>
      <div className="flex flex-col gap-20 py-6">
        {/* 추천 상품 캐러셀 */}
        <TapeCarousel products={featuredProducts(products)} />

        {/* 최근 본 상품(기록이 있을 때만 보임) */}
        <RecentlyViewed />

        {/* 모니터가 있으면 게이밍 모니터 구역을 보인다. */}
        {monitors.length > 0 && (
          <section aria-labelledby="home-monitors" className="flex flex-col gap-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="flex flex-col gap-3">
                <p className="mono-label">[Gaming Monitor Zone]</p>
                <h2 id="home-monitors" className="font-display text-4xl md:text-6xl">
                  게이밍 모니터 존
                </h2>
                <p className="text-mute-100">49인치 32:9 슈퍼 울트라와이드부터 27인치 4K까지, OLED 게이밍 모니터를 모았습니다.</p>
              </div>
              {/* 모니터 전체 목록으로 가는 링크 */}
              <Link href="/gear/monitor" className="inline-flex min-h-8 items-center font-mono text-xs uppercase text-label hover:text-cream">
                모니터 전체 보기 <span aria-hidden="true">→</span>
              </Link>
            </div>
            {/* 모니터 카드 네 개 */}
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {monitors.map((product) => (
                <li key={product.id}>
                  <ProductCard product={product} />
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* 채널(분류) 목록 구역 */}
        <section aria-labelledby="home-channels" className="flex flex-col gap-6">
          <div className="flex items-end justify-between gap-4">
            <h2 id="home-channels" className="font-display text-4xl md:text-6xl">
              채널 목록
            </h2>
            {/* 전체 기어 링크 */}
            <Link href="/gear" className="inline-flex min-h-8 items-center font-mono text-xs uppercase text-label hover:text-cream">
              전체 기어 보기 <span aria-hidden="true">→</span>
            </Link>
          </div>
          {/* 분류마다 채널 번호와 이름을 가진 링크 */}
          <ul className="grid grid-cols-2 border-l border-t border-white/15 sm:grid-cols-3 lg:grid-cols-7">
            {categories.map((category) => (
              <li key={category.id} className="border-b border-r border-white/15">
                <Link
                  href={`/gear/${category.id}`}
                  className="flex h-full min-h-20 flex-col justify-between gap-2 bg-ink-deep/80 p-4 hover:bg-ink-soft"
                >
                  <span className="hud-tag self-start text-[11px]">CH {channelOf(category.id)}</span>
                  <span className="text-base">{category.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* 스크롤로 부품이 모이는 조립 장면 */}
        <AssemblySequence />

        {/* PC 견적·조립 안내 구역과 링크 네 개(견적, 빠른 견적, 조립, 데스크 셋업) */}
        <section aria-labelledby="home-build" className="grid gap-6 border-t border-white/10 pt-10 md:grid-cols-2">
          <div className="flex flex-col gap-3">
            <p className="mono-label">[PC Build · Assembly]</p>
            <h2 id="home-build" className="font-display text-4xl md:text-6xl">
              부품을 고르면
              <br />
              조립까지
            </h2>
          </div>
          <div className="flex flex-col justify-end gap-4 text-mute-100">
            <p>
              CPU부터 케이스까지 칸을 채우면 소켓, 메모리 규격, 파워 용량, 그래픽카드 길이를 바로 확인합니다. 책상·모니터·모니터암도 데스크 셋업에서
              크기와 무게를 맞춰 볼 수 있습니다.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/build" className="inline-flex min-h-11 items-center rounded-md bg-cream px-5 text-ink hover:bg-white">
                PC 견적 시작
              </Link>
              <Link href="/build/quick" className="inline-flex min-h-11 items-center rounded-md border border-white/30 px-5 hover:border-white">
                예산별 빠른 견적
              </Link>
              <Link href="/assembly" className="inline-flex min-h-11 items-center rounded-md border border-white/30 px-5 hover:border-white">
                조립 서비스 안내
              </Link>
              <Link href="/setup" className="inline-flex min-h-11 items-center rounded-md border border-white/30 px-5 hover:border-white">
                데스크 셋업 조합
              </Link>
            </div>
          </div>
        </section>
      </div>
    </CrtScreen>
  );
}
