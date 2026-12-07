// 매일 데모 초기화 크론 라우트. *.dynamic.ts는 서버 빌드에서만 쓰이고 정적 데모 빌드에서는 빠진다.
// 실제 처리는 _app/api에 있고 여기서는 GET만 다시 내보낸다.
export { GET } from "@/_app/api/resetDemo";
