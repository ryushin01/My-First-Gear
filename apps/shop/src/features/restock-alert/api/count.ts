// 서버에서만 쓰이게 하는 표시(브라우저 번들에 들어가면 빌드 오류)
import "server-only";
// 회원의 재입고 신청 목록 질의와 DB 타입
import { listRestockByUser, type Db } from "@mfg/db";
// 상품 판매 정보(재고)를 읽는 서버 함수
import { getSalesInfo } from "@/entities/product/index.server";

/** 재입고 알림을 신청한 상품 중 다시 들어온(재고가 있고 판매 중인) 것의 수. 머리글에 알린다. */
export async function countRestocked(db: Db, userId: number): Promise<number> {
  // 신청 목록과 판매 정보를 동시에 읽는다.
  const [requested, sales] = await Promise.all([listRestockByUser(db, userId), getSalesInfo()]);
  // 재고가 있는 상품 id 집합
  const inStock = new Set(sales.filter((info) => info.stock > 0).map((info) => info.id));
  // 신청한 것 중 재고가 있는 것의 개수
  return requested.filter((id) => inStock.has(id)).length;
}
