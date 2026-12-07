// 서버에서만 쓰이게 하는 표시
import "server-only";
// 캐시 수명·태그 지정 함수
import { cacheLife, cacheTag } from "next/cache";
// 원본 카탈로그와 판매 정보 변환 함수
import { products as baseProducts, toSalesInfo, withSalesInfo, type Product, type SalesInfo } from "@mfg/catalog";
// DB 판매 정보 읽기와 반영 함수
import { applyMerch, getDb, hasDatabase, listMerch, reviewStats } from "@mfg/db";

/** 판매 정보 캐시 태그. 어드민이 값을 바꾸면 이 태그를 비운다. */
export const MERCH_TAG = "merch";
/**
 * 상품별 판매 정보: DB 판매 정보(가격, 재고, 추천, 노출)와 DB 후기를 더한 평점·후기 수. 숨긴 상품은 빠진다.
 * DB에 연결할 수 없으면(로컬 빌드 등) 코드의 기본값을 쓴다.
 */

export async function getSalesInfo(): Promise<SalesInfo[]> {
  // Next 캐시 지시문
  "use cache";
  // 태그를 붙이고
  cacheTag(MERCH_TAG);
  // 수명은 분 단위로 한다.
  cacheLife("minutes");
  // DB가 없으면 코드의 기본값
  if (!hasDatabase()) return toSalesInfo(baseProducts);
  try {
    const db = getDb();
    // 판매 정보와 후기 집계를 동시에 읽는다.
    const [merch, stats] = await Promise.all([listMerch(db), reviewStats(db)]);
    // 평점·후기 수에 DB 후기를 더한다.
    return toSalesInfo(applyMerch(merch, undefined, stats));
    // 읽지 못하면 오류를 남기고 기본 카탈로그를 쓴다.
  } catch (error) {
    console.error("[catalog] DB를 읽지 못해 기본 카탈로그를 씁니다.", error);
    return toSalesInfo(baseProducts);
  }
}
/** 판매 정보를 반영한 상품 목록 (서버 컴포넌트용) */

export async function getCatalog(): Promise<Product[]> {
  return withSalesInfo(baseProducts, await getSalesInfo());
}
