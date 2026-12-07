// product 엔티티의 서버 전용 공개 API
// 카탈로그와 판매 정보 읽기, 캐시 태그
export { getCatalog, getSalesInfo, MERCH_TAG } from "./api/getCatalog";
// 카탈로그를 클라이언트에 내려 주는 서버 컴포넌트
export { WithCatalog } from "./api/WithCatalog";
