// 서버 전용 공유 코드의 공개 API
// 어드민 여부 확인, 비밀번호 비교
export { isAdmin, NOT_ADMIN_MESSAGE, samePassword } from "./admin";
// 서버 액션을 어드민만 쓰게 감싸는 함수
export { guardAction } from "./guardAction";
