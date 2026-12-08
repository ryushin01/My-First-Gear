// 제목 정보 타입
import type { Metadata } from "next";
// 링크
import Link from "next/link";
// 없는 상품일 때 404 화면을 보이는 함수
import { notFound } from "next/navigation";
// 로딩 중 자리를 위한 Suspense
import { Suspense } from "react";
// 상품 조회·분류·다음 상품 함수, V 셋업 배치도 주소, 타입
import { channelOf, getCategory, getProductBySlug, nextInCategory, products, V_PLANNER_URL, type Product } from "@mfg/catalog";
// 없는 화면 제목, 사이트 주소
import { NOT_FOUND_TITLE, SITE_URL } from "@/shared/config";
// 판매 정보를 반영한 카탈로그 읽기
import { getCatalog } from "@/entities/product/index.server";
// 그림 구도 등록부 조회
import { artViewSetOf, photoArtViews } from "@mfg/gear-art";
// 그림 갤러리
import { ArtViewer } from "./ArtViewer";
// 브랜드·영문 이름, 가격, 최근 본 상품
import { BrandName, EnglishName, PriceTag, RecentlyViewed, RecordRecentView } from "@/entities/product";
// 장바구니 담기 버튼
import { AddToCartButton } from "./AddToCartButton";
// 후기·Q&A
import { ProductCommunity } from "./ProductCommunity";
// 비교 담기 버튼
import { CompareButton } from "./CompareButton";
// 재입고 알림 버튼
import { RestockButton } from "@/features/restock-alert";
// 찜 버튼
import { WishButton } from "./WishButton";
// HUD 화면 틀
import { CrtScreen } from "@/widgets/crt-screen";

/** 속성: 주소의 slug(Promise) */
type ProductPageProps = { params: Promise<{ slug: string }> };

/** 화면 프레임은 Suspense 밖에 두어, 내용이 들어와도 본문 바로가기와 초점이 그대로 남게 한다. */
export function ProductPage({ params }: ProductPageProps) {
  return (
    <CrtScreen
      // 상태 표시줄 값(상품 이름)은 주소 값이 풀리면 채운다.
      source={
        <Suspense fallback="TUNING…">
          {params.then(({ slug }) => (
            <ProductSource slug={slug} />
          ))}
        </Suspense>
      }
    >
      {/* 상품 내용도 주소 값이 풀리면 그린다. */}
      <Suspense fallback={<p className="py-24 text-center font-mono text-xs uppercase text-label">Tuning…</p>}>
        {params.then(({ slug }) => (
          <ProductContent slug={slug} />
        ))}
      </Suspense>
    </CrtScreen>
  );
}

/** 상태 표시줄에 보일 값: 채널 번호와 상품 이름(없는 상품이면 빈 글자) */
async function ProductSource({ slug }: { slug: string }) {
  const product = getProductBySlug(slug, await getCatalog());
  return product ? `CH ${channelOf(product.categoryId)} · ${product.name}` : "";
}

/** 상품 내용(서버 컴포넌트) */
async function ProductContent({ slug }: { slug: string }) {
  // 판매 정보를 반영한 카탈로그에서 상품을 찾고
  const catalog = await getCatalog();
  const product = getProductBySlug(slug, catalog);
  // 없으면 404 화면
  if (!product) notFound();

  // 분류, 채널 번호, 같은 분류의 다음 상품, 품절 여부, 그림 구도 목록
  const category = getCategory(product.categoryId);
  const channel = channelOf(product.categoryId);
  const next = nextInCategory(product, catalog);
  const soldOut = product.stock === 0;
  // 사진 그림이 있는 상품은 사진 구도를, 아니면 그림 모델의 구도를 쓴다.
  const viewSet = artViewSetOf(product.slug, photoArtViews) ?? artViewSetOf(product.art.model);

  return (
    <>
      {/* 검색 엔진용 구조화 데이터 */}
      <ProductJsonLd product={product} />
      {/* 왼쪽 글, 오른쪽 그림·사양 두 칸 */}
      <article className="grid gap-10 py-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-start">
        <div className="flex flex-col gap-6">
          {/* 현재 위치(빵 부스러기): Gear / 분류 */}
          <nav aria-label="현재 위치" className="font-mono text-xs uppercase text-label">
            <ol className="flex flex-wrap gap-2">
              <li>
                <Link href="/gear" className="hover:text-cream">
                  Gear
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link href={`/gear/${category.id}`} className="hover:text-cream">
                  {category.name}
                </Link>
              </li>
            </ol>
          </nav>

          {/* 브랜드, 채널, 평점, 재고 정보 */}
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 font-mono text-xs uppercase">
            <dt className="text-label">[Brand]</dt>
            <dd>
              <BrandName product={product} />
            </dd>
            <dt className="text-label">[Channel]</dt>
            <dd>
              CH {channel} · {category.code}
            </dd>
            <dt className="text-label">[Rating]</dt>
            <dd>
              {product.rating.toFixed(1)} / 5 · 후기 {product.reviewCount.toLocaleString("ko-KR")}개
            </dd>
            <dt className="text-label">[Stock]</dt>
            {/* 재고가 5개 미만이면 남은 개수를 알린다. */}
            <dd>{soldOut ? "품절" : product.stock < 5 ? `${product.stock}개 남음` : "재고 있음"}</dd>
          </dl>

          {/* 상품 이름(h1)과 영문 이름, 한 줄 소개, 설명 */}
          <h1 className="font-display text-5xl leading-[1.2] tracking-tight md:text-7xl">{product.name}</h1>
          <EnglishName product={product} className="-mt-3 font-mono text-sm text-label md:text-base" />
          <p className="text-lg text-mute-100">{product.tagline}</p>
          <p className="text-mute-200">{product.description}</p>

          {/* 가격(큰 글씨) */}
          <PriceTag product={product} size="lg" />

          {/* 상담으로만 파는 상품은 상담 신청 링크, 아니면 장바구니 담기 버튼 */}
          {product.purchaseMode === "consult" ? (
            <div className="flex flex-col gap-2">
              <Link
                href={`/consult?product=${product.slug}`}
                className="inline-flex min-h-12 items-center justify-center rounded-md bg-cream px-6 font-medium text-ink hover:bg-white"
              >
                구매 상담 신청
              </Link>
              <p className="text-sm text-mute-200">고가 상품은 상담 후 전시장에서 계약합니다.</p>
            </div>
          ) : (
            <AddToCartButton productId={product.id} productName={product.name} disabled={soldOut} />
          )}
          {/* 품절된 장바구니 상품이면 재입고 알림 신청 버튼 */}
          {soldOut && product.purchaseMode === "cart" && <RestockButton productId={product.id} />}
          {/* 찜, 비교 담기, 최근 본 상품 기록 */}
          <WishButton productId={product.id} productName={product.name} />
          <CompareButton slug={product.slug} name={product.name} />
          <RecordRecentView slug={product.slug} />
        </div>

        <div className="flex flex-col gap-8">
          {/* 큰 그림(구도가 여럿이면 썸네일 줄도 보인다) */}
          <figure className="crt-inset grid aspect-[4/3] place-items-center overflow-hidden text-cream">
            <ArtViewer slug={product.slug} name={product.name} views={viewSet?.views} primaryLabel={viewSet?.primaryLabel} />
            <figcaption className="absolute bottom-3 left-4 font-mono text-[11px] uppercase text-label">Play ▶ {product.slug}</figcaption>
          </figure>

          {/* 사양 표 */}
          <section aria-labelledby={`${product.id}-spec`} className="flex flex-col gap-3">
            <h2 id={`${product.id}-spec`} className="mono-label">
              [Spec]
            </h2>
            <table className="w-full border-collapse text-sm">
              <caption className="sr-only">{product.name} 사양</caption>
              <tbody>
                {product.specs.map((spec) => (
                  <tr key={spec.label} className="border-b border-white/10">
                    <th scope="row" className="w-1/3 py-2.5 pr-4 text-left font-normal text-mute-200">
                      {spec.label}
                    </th>
                    <td className="py-2.5">{spec.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {/* V 셋업 배치도의 모델이 있으면 새 창 링크(보조기기에는 "새 창"이라고 읽힌다) */}
            {product.vModelId && (
              <p className="text-sm text-mute-200">
                {product.source === "v" && "V 셋업 배치도의 실제 모델에서 가져온 상품입니다. "}
                <a
                  href={V_PLANNER_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center text-cream underline underline-offset-4 hover:text-brand"
                >
                  V 셋업 배치도에서 실제 크기로 배치해 보기<span className="sr-only"> (새 창)</span>
                </a>
              </p>
            )}
          </section>

          {/* 같은 분류에 다른 상품이 있으면 다음 상품 링크 */}
          {next.id !== product.id && (
            <Link href={`/product/${next.slug}`} className="group flex items-center justify-between border-t border-white/10 pt-4">
              <span className="mono-label">[Next tape]</span>
              <span className="font-display text-2xl group-hover:text-brand">
                {next.name} <span aria-hidden="true">→</span>
              </span>
            </Link>
          )}
        </div>
      </article>
      {/* 후기·Q&A와 최근 본 상품(지금 상품은 뺀다) */}
      <div className="flex flex-col gap-12 pb-16">
        <ProductCommunity productId={product.id} reviewCount={product.reviewCount} />
        <RecentlyViewed exclude={product.slug} />
      </div>
    </>
  );
}

/** 빌드 때 미리 만들 상품 목록 */
export function generateProductParams() {
  return products.map((product) => ({ slug: product.slug }));
}

/** 상품 화면의 제목·설명·공유 정보를 만든다. */
export async function generateProductMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  // 없는 상품은 스트리밍 도중 404 화면이 되어 이 메타데이터가 그대로 쓰인다. 404 화면과 같은 제목을 준다.
  const product = getProductBySlug(slug);
  if (!product) return { title: NOT_FOUND_TITLE };
  // 설명: 한 줄 소개, 브랜드와 분류, 영문 이름
  const description = `${product.tagline} · ${product.brand} ${getCategory(product.categoryId).name}${product.nameEn ? ` (${product.nameEn})` : ""}`;
  return {
    title: product.name,
    description,
    // 정식 주소(canonical)와 공유 미리보기 정보
    alternates: { canonical: `/product/${product.slug}` },
    openGraph: { title: product.name, description, url: `/product/${product.slug}` },
  };
}

/** 검색 엔진용 상품 구조화 데이터 (schema.org Product) */
function ProductJsonLd({ product }: { product: Product }) {
  // 이름, 영문 이름, 설명, 브랜드, 분류, 상품 번호
  const data = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    ...(product.nameEn ? { alternateName: product.nameEn } : {}),
    description: product.description,
    brand: { "@type": "Brand", name: product.brand, ...(product.brandEn ? { alternateName: product.brandEn } : {}) },
    category: getCategory(product.categoryId).name,
    sku: product.id,
    // 공유 이미지 주소와 평점
    image: new URL(`/product/${product.slug}/opengraph-image`, SITE_URL).href,
    aggregateRating: { "@type": "AggregateRating", ratingValue: product.rating, reviewCount: product.reviewCount },
    // 가격(원), 재고 여부, 상품 주소
    offers: {
      "@type": "Offer",
      price: product.price,
      priceCurrency: "KRW",
      availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: new URL(`/product/${product.slug}`, SITE_URL).href,
    },
    // </script>가 끼어들지 못하게 <를 이스케이프한다.
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
