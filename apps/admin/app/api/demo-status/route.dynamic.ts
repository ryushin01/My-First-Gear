// 데모 상태 확인 API 라우트. *.dynamic.ts는 서버 빌드에서만 쓰이고 정적 데모 빌드에서는 빠진다.
// 실제 처리는 _app 계층의 GET에 있고, 여기서는 라우트로 다시 내보내기만 한다.
export { GET } from "@/_app/api/demoStatus";
