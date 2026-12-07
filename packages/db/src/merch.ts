// 상품 판매 정보(가격·재고·노출·추천) 질의. 원본 카탈로그는 코드에 있고, 어드민이 바꾸는 값만 DB(product_merch)에 둔다.
import { getProductById, products as catalogProducts, type Product } from "@mfg/catalog";
import type { Db } from "./client";
import { productMerch } from "./schema";

/** 테이블 행 타입. */
export type Merch = typeof productMerch.$inferSelect;

/** 카탈로그 상품의 기본 판매 정보. */
const defaultMerch = (p: Product): Omit<Merch, "updatedAt"> => ({
  productId: p.id,
  price: p.price,
  listPrice: p.listPrice ?? null,
  stock: p.stock,
  featured: Boolean(p.featured),
  visible: true,
});
/** 카탈로그 기본값으로 만든 판매 정보(시드와 초기화에 쓴다) */

export function seedMerch(): Omit<Merch, "updatedAt">[] {
  return catalogProducts.map(defaultMerch);
}
/**
 * 카탈로그에는 있지만 판매 정보 행이 아직 없는 상품(새로 올렸거나 V에서 가져온 상품)에 기본 행을 만든다.
 * 이미 있는 행은 그대로 둔다. 주문처럼 행을 잠그기 전에 부른다.
 */

/** insert만 쓰므로 Db 전체가 아니라 그 부분만 받는다(트랜잭션 객체도 넘길 수 있다). */
export async function ensureMerch(db: Pick<Db, "insert">, productIds: readonly string[]): Promise<void> {
  // 동시에 온 주문이 같은 상품들을 서로 다른 순서로 넣다가 교착하지 않게, 겹친 id를 빼고 id 순서로 넣는다.
  const rows = [...new Set(productIds)].sort().flatMap((id) => {
    const product = getProductById(id);
    return product ? [defaultMerch(product)] : [];
  });
  // onConflictDoNothing: 이미 있는 행은 건드리지 않는다.
  if (rows.length) await db.insert(productMerch).values(rows).onConflictDoNothing();
}

export async function listMerch(db: Db): Promise<Merch[]> {
  return db.select().from(productMerch);
}

/** 어드민이 바꿀 수 있는 값만 모은 타입. 모두 선택 사항이다. */
export type MerchPatch = Partial<Pick<Merch, "price" | "listPrice" | "stock" | "featured" | "visible">>;
/** 판매 정보를 바꾼다. 행이 없는 카탈로그 상품은 기본값에 바꾼 값을 얹어 새로 만든다. 카탈로그에 없는 id는 undefined. */

export async function updateMerch(db: Db, productId: string, patch: MerchPatch): Promise<Merch | undefined> {
  const product = getProductById(productId);
  if (!product) return undefined;
  const updatedAt = new Date();
  // upsert: 없으면 넣고, 있으면 바꾼 값만 갱신한다(한 문장이라 동시에 불러도 안전).
  const [row] = await db
    .insert(productMerch)
    .values({ ...defaultMerch(product), ...patch, updatedAt })
    .onConflictDoUpdate({ target: productMerch.productId, set: { ...patch, updatedAt } })
    .returning();
  return row;
}
/**
 * 카탈로그 상품에 DB 판매 정보를 덮어쓴다. 숨긴 상품은 뺀다.
 * stats를 주면 카탈로그의 누적 후기(가상 값)에 DB 후기를 더해 평점과 후기 수를 다시 계산한다.
 */

export function applyMerch(
  merch: Merch[],
  source: Product[] = catalogProducts,
  stats: Record<string, { count: number; sum: number }> = {},
): Product[] {
  // 상품 id로 빨리 찾으려고 Map을 만든다.
  const byId = new Map(merch.map((m) => [m.productId, m]));
  return source.flatMap((product) => {
    const m = byId.get(product.id);
    const extra = stats[product.id];
    // 후기 수와 평점(소수 첫째 자리 반올림)을 새로 계산한다.
    const reviewCount = product.reviewCount + (extra?.count ?? 0);
    const rating = extra ? Math.round(((product.rating * product.reviewCount + extra.sum) / reviewCount) * 10) / 10 : product.rating;
    // 판매 정보 행이 없으면 카탈로그 값에 평점만 반영한다.
    if (!m) return [{ ...product, reviewCount, rating }];
    // 숨긴 상품은 목록에서 뺀다(빈 배열).
    if (!m.visible) return [];
    return [
      {
        ...product,
        price: m.price,
        listPrice: m.listPrice ?? undefined,
        stock: m.stock,
        featured: m.featured,
        reviewCount,
        rating,
      },
    ];
  });
}
