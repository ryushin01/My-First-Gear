// 상품 상세의 공유 이미지(OG) 라우트
// 이미지 컴포넌트, 미리 만들 상품 목록, 설명, 형식, 크기를 product 슬라이스에서 다시 내보낸다.
export {
  ProductOgImage as default,
  generateOgParams as generateStaticParams,
  ogAlt as alt,
  ogContentType as contentType,
  ogSize as size,
} from "@/_pages/product";
