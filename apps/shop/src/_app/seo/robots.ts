// robots 타입
import type { MetadataRoute } from "next";
// 사이트 주소
import { SITE_URL } from "@/shared/config";

/** 검색 엔진 안내: 모든 검색 로봇에게 허용하되 개인·결제 화면과 API는 막는다. */
export default function robots(): MetadataRoute.Robots {
  // 사이트맵 주소를 알려 준다.
  return {
    // 마이페이지·결제·장바구니·API 경로는 색인에서 뺀다.
    rules: { userAgent: "*", allow: "/", disallow: ["/my", "/checkout", "/cart", "/api/"] },
    sitemap: new URL("/sitemap.xml", SITE_URL).href,
  };
}
