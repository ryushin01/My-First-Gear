/**
 * 사이트 주소. Vercel 운영 배포는 VERCEL_PROJECT_PRODUCTION_URL을 자동으로 넣어 준다.
 * 환경 변수 → Vercel 운영 주소 → 로컬 주소 순으로 정한다.
 */
export const SITE_URL = new URL(
  process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000"),
);

/** 사이트 이름 */
export const SITE_NAME = "My First Gear";

/** 없는 주소·상품·카테고리 화면의 제목 */
export const NOT_FOUND_TITLE = "신호를 찾지 못했습니다";
/** 사이트 설명(검색·공유 미리보기에 쓰인다) */
export const SITE_DESCRIPTION = "컴퓨터 부품부터 오디오, 탈것, 시계까지 첫 장비를 고르는 기어 숍 (포트폴리오 데모)";

/** 정적 데모 빌드(Cloudflare Workers(정적 자산), 서버 없음)인지. 서버가 필요한 공유 미리보기·공유 이미지 주소를 쓰지 않는다. */
export const STATIC_DEMO = process.env.NEXT_PUBLIC_MFG_STATIC_DEMO === "1";
