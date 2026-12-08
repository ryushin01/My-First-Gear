// /gear/<분류> 라우트(분류별 상품 목록)
// 화면, 분류별 제목, 미리 만들 분류 목록을 다시 내보낸다.
export {
  CategoryGearPage as default,
  generateCategoryMetadata as generateMetadata,
  generateCategoryParams as generateStaticParams,
} from "@/_pages/gear-list";
