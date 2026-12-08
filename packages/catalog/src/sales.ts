// 판매 정보: DB(어드민)에서 바뀌는 값과 DB 후기를 더한 평점.
// 원본 카탈로그(설명·사양·그림)는 코드에 있으므로, 화면에는 판매 정보만 보내고 브라우저가 원본과 합친다(가격 반영본 전체를 다시 보내지 않게).
import type { Product } from "./types";

/** Pick<Product, ...>: Product에서 고른 속성만 담은 타입. & { ... }로 모양을 조금 바꾼 속성을 더한다. */
export type SalesInfo = Pick<Product, "id" | "price" | "stock" | "rating" | "reviewCount"> & {
  // JSON으로 보낼 때 undefined는 사라지므로, "정가 없음"을 null로 분명히 적는다.
  listPrice: number | null;
  featured: boolean;
};

/** 판매 정보를 반영한 상품 목록에서 판매 정보만 뽑는다. 목록에 없는 상품은 숨긴 상품이다. */
export function toSalesInfo(list: Product[]): SalesInfo[] {
  // 매개변수 자리에서 바로 구조 분해해 필요한 속성만 꺼낸다.
  return list.map(({ id, price, listPrice, stock, featured, rating, reviewCount }) => ({
    id,
    price,
    listPrice: listPrice ?? null,
    stock,
    // 추천이 아니면 원본에는 값이 없다(undefined). 보낼 때는 false로 채운다.
    featured: Boolean(featured),
    rating,
    reviewCount,
  }));
}

/** 원본 카탈로그에 판매 정보를 덧칠한다. 판매 정보가 없는 상품(숨긴 상품)은 빼고, 원본 순서를 지킨다. */
export function withSalesInfo(base: Product[], sales: SalesInfo[]): Product[] {
  // id로 빨리 찾으려고 Map을 만든다(배열에서 매번 find하면 상품 수만큼 느려진다).
  const byId = new Map(sales.map((info) => [info.id, info]));
  // flatMap: 항목마다 배열을 돌려주고 한 겹 펼친다. 빈 배열을 돌려주면 그 상품이 빠진다(filter + map을 한 번에).
  return base.flatMap((product) => {
    const info = byId.get(product.id);
    if (!info) return [];
    // listPrice만 따로 빼고 나머지를 rest에 모은다.
    const { listPrice, ...rest } = info;
    // 원본 위에 판매 값을 덮어쓴다. null로 온 정가는 원래 모양(undefined)으로 되돌린다.
    return [{ ...product, ...rest, listPrice: listPrice ?? undefined }];
  });
}
