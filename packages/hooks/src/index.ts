// @mfg/hooks 패키지의 공개 API(바깥에서 가져갈 수 있는 것의 목록).
// 쇼핑몰(shop)과 백오피스(admin)가 함께 쓰는 React 훅과 서버 액션 호출 도우미를 여기서만 내보낸다.
// 파일 안쪽 경로(./useOnline 등)를 바깥에서 직접 가져오지 않게 해, 안을 고쳐도 쓰는 쪽이 깨지지 않게 한다.
export { ACTION_FAILED_MESSAGE, callAction } from "./actions";
// export type은 타입만 내보낸다. 빌드 결과(JS)에는 남지 않는다.
export type { ActionFailure } from "./actions";
export { useActionFormLock, useSubmitLock } from "./useSubmitLock";
export { useOnline } from "./useOnline";
export { useServiceWorker } from "./useServiceWorker";
export { DEMO_CHANGE_EVENT, useClientRender } from "./useClientRender";
