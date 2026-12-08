// 사이트맵 타입
import type { MetadataRoute } from "next";
// 분류·상품 목록
import { categories, products } from "@mfg/catalog";
// 사이트 주소
import { SITE_URL } from "@/shared/config";

/** sitemap.xml 내용: 정적 화면, 분류별 목록, 상품 상세의 주소와 갱신 빈도·중요도 */
export default function sitemap(): MetadataRoute.Sitemap {
  // 경로를 사이트 주소의 전체 주소로 바꾼다.
  const url = (path: string) => new URL(path, SITE_URL).href;
  return [
    // 홈은 매일 갱신, 가장 중요(1)
    { url: url("/"), changeFrequency: "daily", priority: 1 },
    // 주요 화면(목록·견적·셋업·조립·검색·비교·주문 조회·상담)은 주 단위, 중요도 0.6
    ...["/gear", "/build", "/build/quick", "/setup", "/assembly", "/search", "/compare", "/orders", "/consult"].map((path) => ({
      url: url(path),
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
    // 분류별 목록
    ...categories.map((c) => ({ url: url(`/gear/${c.id}`), changeFrequency: "daily" as const, priority: 0.7 })),
    // 상품 상세 주소는 상품마다 하나씩
    ...products.map((p) => ({ url: url(`/product/${p.slug}`), changeFrequency: "daily" as const, priority: 0.8 })),
  ];
}
