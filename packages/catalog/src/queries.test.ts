// 상품 목록 조회·카테고리·조립 서비스·배송비 테스트. 실제 카탈로그 데이터로 규칙이 지켜지는지 본다.
import { describe, expect, it } from "vitest";
import { categories, channelOf, getCategory, isCategoryId } from "./categories";
import { products } from "./products";
import {
  brandsOf,
  discountRate,
  featuredProducts,
  formatPrice,
  getProductById,
  getProductBySlug,
  isSortKey,
  listProducts,
  nextInCategory,
  sortOptions,
} from "./queries";
import { assemblyServices, FREE_SHIPPING_FROM, getService, SHIPPING_FEE, shippingFee } from "./services";
import type { Product } from "./types";

/** 그래픽카드 목록을 자주 쓰므로 함수로 만들어 둔다. */
const gpus = () => listProducts({ categoryId: "gpu" });

describe("상품 목록 조회", () => {
  // 거르기와 정렬을 한 번에 확인한다.
  it("카테고리·묶음·브랜드·재고로 거르고, 고른 순서로 정렬한다", () => {
    expect(gpus().length).toBeGreaterThan(1);
    expect(gpus().every((p) => p.categoryId === "gpu")).toBe(true);

    // PC 부품 묶음에 든 카테고리 id 모음.
    const pcParts = new Set(categories.filter((c) => c.group === "pc-parts").map((c) => c.id));
    expect(listProducts({ group: "pc-parts" }).every((p) => pcParts.has(p.categoryId))).toBe(true);

    // 배열 구조 분해로 첫 브랜드만 꺼낸다.
    const [brand] = brandsOf(gpus());
    expect(listProducts({ categoryId: "gpu", brands: [brand] }).every((p) => p.brand === brand)).toBe(true);

    // 재고를 0과 1로 번갈아 바꾼 목록으로 "품절 빼기"를 시험한다.
    const source: Product[] = gpus().map((p, i) => ({ ...p, stock: i % 2 }));
    expect(listProducts({ inStockOnly: true }, source).every((p) => p.stock > 0)).toBe(true);

    // 정렬 기준별 가격 목록. toSorted·toReversed는 원본을 바꾸지 않는 새 배열 메서드다.
    const prices = (sort: "price-asc" | "price-desc") => listProducts({ categoryId: "gpu", sort }).map((p) => p.price);
    expect(prices("price-asc")).toEqual(prices("price-asc").toSorted((a, b) => a - b));
    expect(prices("price-desc")).toEqual(prices("price-asc").toReversed());
    const sales = listProducts({ categoryId: "gpu", sort: "sales" }).map((p) => p.salesRank);
    expect(sales).toEqual(sales.toSorted((a, b) => a - b));
    const reviews = listProducts({ categoryId: "gpu", sort: "reviews" }).map((p) => p.reviewCount);
    expect(reviews).toEqual(reviews.toSorted((a, b) => b - a));
  });

  it("추천순은 추천 상품이 먼저이고, 최신순은 출시일을 모르는 상품을 뒤로 보낸다", () => {
    // 앞의 세 상품을 고쳐 추천·출시일 조건을 만든다(첫 상품은 출시일 없음, 셋째는 추천).
    // 대표 상품 목록에 없는 임시 slug를 붙여, 추천 조건만 보게 한다.
    const source: Product[] = gpus()
      .slice(0, 3)
      .map((p, i) => ({ ...p, slug: `sort-test-${i}`, featured: i === 2, releasedAt: i === 0 ? undefined : `2026-0${i}-01` }));
    expect(listProducts({}, source)[0].featured).toBe(true);
    // 출시일 모르는 상품이 맨 뒤에 와야 한다.
    expect(listProducts({ sort: "newest" }, source).map((p) => p.releasedAt)).toEqual(["2026-02-01", "2026-01-01", undefined]);
  });

  // 주소의 ?sort= 값은 정해 둔 값만 받아야 한다.
  it("정렬 키는 정한 값만 받는다", () => {
    for (const { value } of sortOptions) expect(isSortKey(value)).toBe(true);
    expect(isSortKey("cheapest")).toBe(false);
    expect(isSortKey(undefined)).toBe(false);
  });

  // toBe는 같은 객체(참조)인지 본다. 찾은 상품이 원본 배열의 그 객체여야 한다.
  it("slug·id로 찾고, 같은 카테고리의 다음 상품은 마지막이면 처음으로 돌아간다", () => {
    const [first] = products;
    expect(getProductBySlug(first.slug)).toBe(first);
    expect(getProductById(first.id)).toBe(first);
    expect(getProductBySlug("없는-상품")).toBeUndefined();

    const list = gpus();
    // 첫 상품의 다음은 둘째, 마지막의 다음은 첫 상품(한 바퀴 돎).
    expect(nextInCategory(list[0]).id).toBe(list[1].id);
    expect(nextInCategory(list[list.length - 1]).id).toBe(list[0].id);
  });

  it("추천 상품과 브랜드 목록(중복 없이 가나다순)", () => {
    expect(featuredProducts().every((p) => p.featured)).toBe(true);
    const brands = brandsOf(products);
    // Set 크기가 배열 길이와 같으면 겹치는 브랜드가 없다는 뜻.
    expect(new Set(brands).size).toBe(brands.length);
    expect(brands).toEqual(brands.toSorted((a, b) => a.localeCompare(b, "ko")));
  });

  it("가격 표기와 할인율(정가가 없거나 판매가보다 낮으면 없음)", () => {
    expect(formatPrice(1234567)).toBe("1,234,567원");
    const [p] = products;
    // 정가 100,000원을 75,000원에 팔면 25% 할인.
    expect(discountRate({ ...p, price: 75_000, listPrice: 100_000 })).toBe(25);
    expect(discountRate({ ...p, price: 100_000, listPrice: 90_000 })).toBeNull();
    expect(discountRate({ ...p, listPrice: undefined })).toBeNull();
  });
});

describe("카테고리", () => {
  // 타입상 있는 id만 받지만, 바깥에서 온 잘못된 값으로 불리면 알 수 있게 던져야 한다.
  it("id로 찾고, 없는 id는 오류로 알린다", () => {
    expect(getCategory("gpu").name).toBe("그래픽카드");
    expect(isCategoryId("gpu")).toBe(true);
    expect(isCategoryId("tv")).toBe(false);
    // 바깥에서 들어온 문자열(주소 등)로 부른 경우. 메서드 타입은 매개변수를 넓게 받을 수 있다.
    const fromOutside: { get(id: string): unknown } = { get: getCategory };
    expect(() => fromOutside.get("tv")).toThrow(/Unknown category/);
  });

  // 채널 번호는 카테고리 목록 순서다(CPU가 1번, 그래픽카드가 4번).
  it("채널 번호는 카테고리 순서대로 두 자리", () => {
    expect(channelOf("cpu")).toBe("01");
    expect(channelOf("gpu")).toBe("04");
  });
});

describe("조립 서비스와 배송비", () => {
  it("서비스를 id로 찾는다", () => {
    expect(getService("svc-assembly")?.required).toBe(true);
    expect(getService("svc-없음")).toBeUndefined();
    expect(assemblyServices.every((s) => s.price > 0)).toBe(true);
  });

  // 경계 값(기준 바로 아래·같음)을 확인한다.
  it("빈 장바구니와 무료 배송 기준 이상은 0원, 그 아래는 배송비", () => {
    expect(shippingFee(0)).toBe(0);
    expect(shippingFee(FREE_SHIPPING_FROM - 1)).toBe(SHIPPING_FEE);
    expect(shippingFee(FREE_SHIPPING_FROM)).toBe(0);
  });
  it("추천순에서는 카테고리 대표 상품이 맨 앞에 온다", () => {
    // 대표 상품은 GPU 카테고리의 RTX 4090이다(다른 상품보다 평점이 낮아도 앞에 온다).
    const first = listProducts({ categoryId: "gpu" })[0];
    expect(first.slug).toBe("gigabyte-rtx-4090-aero-oc-24g");
  });
});
