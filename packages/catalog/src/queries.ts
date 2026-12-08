// 상품 목록 조회: 걸러 내기·정렬·찾기·가격 표기. 서버와 브라우저(정적 데모)가 같은 함수를 쓴다.
import { categories } from "./categories";
import { products } from "./products";
import type { CategoryGroupId, CategoryId, Product } from "./types";

/** 정렬 기준. 주소의 ?sort= 값으로도 쓰인다. */
export type SortKey = "recommended" | "sales" | "price-asc" | "price-desc" | "newest" | "reviews";

/** 정렬 고르기 상자에 보여 줄 이름. */
export const sortOptions: { value: SortKey; label: string }[] = [
  { value: "recommended", label: "추천순" },
  { value: "sales", label: "판매량순" },
  { value: "price-asc", label: "낮은 가격순" },
  { value: "price-desc", label: "높은 가격순" },
  { value: "newest", label: "최신순" },
  { value: "reviews", label: "후기 많은 순" },
];

/** 주소에서 온 값이 정렬 기준인지 확인하는 타입 가드. */
export function isSortKey(value: string | undefined): value is SortKey {
  return sortOptions.some((option) => option.value === value);
}

/**
 * 카테고리별 대표 상품. 카테고리 목록의 추천순에서 같은 카테고리 안 맨 앞에 온다.
 * 대표 상품 하나가 한 카테고리에만 속하므로 카테고리마다 하나씩 앞에 선다.
 */
export const representativeSlugs: ReadonlySet<string> = new Set([
  "intel-core-i9-12900k", // CPU
  "asus-rog-maximus-z690-extreme", // 메인보드
  "gskill-trident-z5-rgb-ddr5-6400-96gb", // 메모리
  "gigabyte-rtx-4090-aero-oc-24g", // 그래픽카드
  "sk-hynix-platinum-p51-2tb", // SSD
  "asus-rog-thor-1200w-platinum-ii", // 파워
  "cougar-conquer", // 케이스
  "nzxt-kraken-z73", // 쿨러
  "asus-rog-strix-riser-cable", // 라이저 킷
  "microsoft-windows-11-pro", // OS
  "phoenix-keyboard", // 키보드
  "samsung-odyssey-oled-g9-g95sd", // 모니터
  "logitech-g903-hero", // 마우스
  "herman-miller-aeron", // 의자
  "oframe-barco-1600", // 책상
  "oframe-feno-1000", // 선반·가구
  "ergotron-hx", // 모니터암
  "benq-screenbar-halo-2", // 조명
  "hoverpen-2-interstellar", // 데스크 소품
  "apple-macbook-pro-14", // 노트북
  "apple-mac-studio-2025", // 데스크톱
  "lenovo-legion-y700", // 전자제품
  "astell-kern-ak120", // DAP
  "bang-olufsen-a8", // 이어폰
  "sony-mdr-1a", // 헤드폰
  "genelec-8020d", // 스피커
  "shure-sm7db", // 마이크
  "ifi-xdsd-gryphon", // DAC·앰프
  "roland-fantom-08", // 악기
  "playstation-5-pro", // 게임기
  "strida-lt", // 자전거
  "ducati-panigale-v4-s", // 모터사이클
  "genesis-g80", // 자동차
  "sinn-556-i", // 시계
  "nordisk-asgard-12-6", // 캠핑
]);

/**
 * 정렬 기준별 비교 함수. Record<SortKey, ...>라 기준을 하나 더하면 여기도 채워야 타입 검사가 통과한다.
 * 비교 함수는 a가 앞이면 음수, 뒤면 양수를 돌려준다.
 */
const comparators: Record<SortKey, (a: Product, b: Product) => number> = {
  // 추천순: 카테고리 대표 상품을 먼저, 그다음 추천 상품, 같으면 평점이 높은 순. ||는 앞이 0(같음)일 때만 뒤를 쓴다.
  recommended: (a, b) =>
    Number(representativeSlugs.has(b.slug)) - Number(representativeSlugs.has(a.slug)) ||
    Number(Boolean(b.featured)) - Number(Boolean(a.featured)) ||
    b.rating - a.rating,
  sales: (a, b) => a.salesRank - b.salesRank,
  "price-asc": (a, b) => a.price - b.price,
  "price-desc": (a, b) => b.price - a.price,
  // 최신순: 날짜 글자(YYYY-MM-DD)는 글자 순서가 곧 날짜 순서다. 출시일을 모르는 상품(V에서 가져온 상품)은 뒤로 보낸다.
  newest: (a, b) => (b.releasedAt ?? "").localeCompare(a.releasedAt ?? ""),
  reviews: (a, b) => b.reviewCount - a.reviewCount,
};

/** 목록 조회 조건. 모두 선택 사항이다. */
export type ProductQuery = {
  categoryId?: CategoryId;
  group?: CategoryGroupId;
  brands?: string[];
  inStockOnly?: boolean;
  sort?: SortKey;
};

/**
 * 조건에 맞는 상품을 걸러 정렬한다.
 * source: DB 판매 정보를 반영한 상품 목록. 없으면 코드의 기본 카탈로그
 */
export function listProducts(query: ProductQuery = {}, source: Product[] = products): Product[] {
  // 대분류로 찾을 때는 그 묶음에 든 카테고리 id를 Set으로 모아 빨리 확인한다.
  const groupCategories = query.group ? new Set(categories.filter((c) => c.group === query.group).map((c) => c.id)) : null;

  return (
    // 조건이 없으면(!query.categoryId) 모두 통과한다.
    source
      .filter((p) => !query.categoryId || p.categoryId === query.categoryId)
      // ?.length: 브랜드 목록이 없거나 비었으면 거르지 않는다.
      .filter((p) => !groupCategories || groupCategories.has(p.categoryId))
      .filter((p) => !query.brands?.length || query.brands.includes(p.brand))
      // toSorted: 원본을 바꾸지 않고 정렬한 새 배열을 돌려준다(sort는 원본을 바꾼다).
      .filter((p) => !query.inStockOnly || p.stock > 0)
      .toSorted(comparators[query.sort ?? "recommended"])
  );
}

// slug로 상품 하나를 찾는다(상세 화면).
export function getProductBySlug(slug: string, source: Product[] = products): Product | undefined {
  return source.find((p) => p.slug === slug);
}

// id로 상품 하나를 찾는다(장바구니·주문).
export function getProductById(id: string, source: Product[] = products): Product | undefined {
  return source.find((p) => p.id === id);
}

// 홈 캐러셀에 싣는 추천 상품.
export function featuredProducts(source: Product[] = products): Product[] {
  return source.filter((p) => p.featured);
}

// 목록의 브랜드 이름을 겹치지 않게 모아 한국어 가나다순으로 정렬한다.
export function brandsOf(list: Product[]): string[] {
  return [...new Set(list.map((p) => p.brand))].sort((a, b) => a.localeCompare(b, "ko"));
}

// 같은 카테고리에서 다음 상품. 마지막이면 처음으로 돌아간다("Next tape").
export function nextInCategory(product: Product, source: Product[] = products): Product {
  // % 연산으로 끝에서 처음으로 돈다.
  const list = listProducts({ categoryId: product.categoryId }, source);
  const index = list.findIndex((p) => p.id === product.id);
  return list[(index + 1) % list.length];
}

/** 가격 표기: 1,234,000원. 숫자를 쉼표로 끊어 주는 포맷터는 만들기가 비싸므로 한 번만 만든다. */
const won = new Intl.NumberFormat("ko-KR");

export function formatPrice(value: number): string {
  return `${won.format(value)}원`;
}

// 할인율(%). 정가가 없거나 판매가보다 낮지 않으면 null.
export function discountRate(product: Product): number | null {
  if (!product.listPrice || product.listPrice <= product.price) return null;
  return Math.round((1 - product.price / product.listPrice) * 100);
}
