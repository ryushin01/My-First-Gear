// /consults 라우트. Next의 app/ 라우트는 _pages 슬라이스를 다시 내보내기만 한다.
// 상담 신청 화면을 기본 내보내기로, 페이지 제목 정보를 metadata로 내보낸다.
export { ConsultsPage as default, consultsMetadata as metadata } from "@/_pages/consults";
