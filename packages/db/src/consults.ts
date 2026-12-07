// 상담 신청 질의: 만들기, 목록, 상태 바꾸기.
import { desc, eq } from "drizzle-orm";
import type { Db } from "./client";
import { consultRequests, type ConsultStatus } from "./schema";

/** 테이블에서 읽은 행의 타입을 스키마에서 그대로 뽑는다(손으로 따로 적지 않는다). */
export type ConsultRequest = typeof consultRequests.$inferSelect;

export async function createConsult(
  db: Db,
  input: { productSlug: string | null; name: string; phone: string; preferredDate: string | null; message: string },
): Promise<ConsultRequest> {
  // returning(): 넣은 행을 바로 돌려받는다. 배열로 오므로 첫 행만 꺼낸다.
  const [row] = await db.insert(consultRequests).values(input).returning();
  return row;
}

export async function listConsults(db: Db): Promise<ConsultRequest[]> {
  // 최근 신청부터 200건까지만 읽는다.
  return db.select().from(consultRequests).orderBy(desc(consultRequests.createdAt)).limit(200);
}

/** 상태를 바꾸고 바뀐 행을 돌려준다. 없는 id면 undefined. */
export async function updateConsultStatus(db: Db, id: number, status: ConsultStatus) {
  const [row] = await db.update(consultRequests).set({ status }).where(eq(consultRequests.id, id)).returning();
  return row;
}
