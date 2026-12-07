// /orders/<번호> 라우트(주문 상세, 서버 빌드)
// 화면과 번호별 제목을 만드는 함수를 _pages에서 다시 내보낸다.
export { OrderDetailPage as default, generateOrderMetadata as generateMetadata } from "@/_pages/order-detail";
