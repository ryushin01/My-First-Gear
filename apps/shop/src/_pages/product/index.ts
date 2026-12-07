// product 슬라이스의 공개 API
// 상품 상세 화면, 상품별 제목, 미리 만들 상품 목록
export { generateProductMetadata, generateProductParams, ProductPage } from "./ui/ProductPage";
// 공유 이미지(OG) 관련 내보내기
export { generateOgParams, ogAlt, ogContentType, ogSize, ProductOgImage } from "./api/ogImage";
