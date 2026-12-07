// 마이페이지 질의: 내 주문, 찜, 저장한 견적.
import { and, desc, eq } from "drizzle-orm";
import type { Db } from "./client";
import { orders, savedBuilds, wishlists } from "./schema";

/** 내 주문 최근 50건과 품목·진행 기록. 진행 기록은 id 순(오래된 것부터). */
export async function listOrdersByUser(db: Db, userId: number) {
  return db.query.orders.findMany({
    where: eq(orders.userId, userId),
    orderBy: [desc(orders.createdAt)],
    with: { lines: true, events: { orderBy: (e, { asc }) => [asc(e.id)] } },
    limit: 50,
  });
}
/** 찜 */

/** 찜한 상품 id를 최근 찜한 순으로. */
export async function listWishlist(db: Db, userId: number): Promise<string[]> {
  const rows = await db
    .select({ productId: wishlists.productId })
    .from(wishlists)
    .where(eq(wishlists.userId, userId))
    .orderBy(desc(wishlists.createdAt));
  return rows.map((r) => r.productId);
}

/** 찜 여부. */
export async function isWished(db: Db, userId: number, productId: string): Promise<boolean> {
  const row = await db.query.wishlists.findFirst({ where: and(eq(wishlists.userId, userId), eq(wishlists.productId, productId)) });
  return Boolean(row);
}
/** 찜을 켜거나 끈다. 바뀐 뒤 상태를 돌려준다. */

export async function toggleWish(db: Db, userId: number, productId: string): Promise<boolean> {
  // 먼저 지워 보고, 지운 행이 있으면 "꺼짐", 없으면 새로 넣어 "켜짐"으로 한다.
  const deleted = await db
    .delete(wishlists)
    .where(and(eq(wishlists.userId, userId), eq(wishlists.productId, productId)))
    .returning();
  if (deleted.length > 0) return false;
  await db.insert(wishlists).values({ userId, productId });
  return true;
}
/** 저장한 견적 */

export async function saveBuild(db: Db, input: { userId: number; name: string; encoded: string; total: number }) {
  const [row] = await db.insert(savedBuilds).values(input).returning();
  return row;
}

export async function listSavedBuilds(db: Db, userId: number) {
  return db.select().from(savedBuilds).where(eq(savedBuilds.userId, userId)).orderBy(desc(savedBuilds.createdAt)).limit(50);
}

/** 내 견적만 지울 수 있게 id와 회원을 함께 조건으로 건다. 지웠는지(true/false)를 돌려준다. */
export async function deleteSavedBuild(db: Db, userId: number, id: number) {
  const rows = await db
    .delete(savedBuilds)
    .where(and(eq(savedBuilds.id, id), eq(savedBuilds.userId, userId)))
    .returning();
  return rows.length > 0;
}
