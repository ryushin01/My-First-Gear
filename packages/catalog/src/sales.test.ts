// 판매 정보(가격·재고 등)만 주고받는 방식이 원본 카탈로그와 합쳐 같은 결과를 내는지 확인한다.
import { describe, expect, it } from "vitest";
import { products } from "./products";
import { toSalesInfo, withSalesInfo } from "./sales";

describe("판매 정보 덧칠", () => {
  it("판매 정보만 주고받아도 원본 카탈로그와 합치면 같은 상품 목록이 된다", () => {
    // 앞 다섯 상품의 판매 값을 일부러 바꿔 "어드민이 고친 상태"를 만든다.
    const changed = products
      .slice(0, 5)
      .map((p, i) => ({ ...p, price: p.price + i, stock: i, featured: i % 2 === 0, listPrice: i ? p.price + 1000 : undefined }));
    // 여섯 번째 상품을 빼서 숨긴 상품을 흉내 낸다.
    const visible = [...changed, ...products.slice(6)];
    // 판매 정보만 뽑았다가 원본에 덧칠하면 원래 목록과 같아야 한다.
    // 덧칠한 뒤 추천 여부(featured)는 언제나 true/false로 채워진다(원본은 추천이 아니면 값이 없음).
    expect(withSalesInfo(products, toSalesInfo(visible))).toEqual(visible.map((p) => ({ ...p, featured: Boolean(p.featured) })));
  });

  // 화면에 보내는 데이터가 가벼워졌는지 확인한다(원본 전체의 1/5보다 작아야 한다).
  it("판매 정보는 원본보다 훨씬 작다", () => {
    const full = JSON.stringify(products).length;
    const sales = JSON.stringify(toSalesInfo(products)).length;
    expect(sales).toBeLessThan(full / 5);
  });
});
