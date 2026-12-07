// 클라이언트 전용(useSyncExternalStore). 서버 모듈도 가져가는 shared/lib 묶음에는 넣지 않는다.
// 공유 후 되돌리기 상태 만들기
export { createShareUndo } from "./createShareUndo";
