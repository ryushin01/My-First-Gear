// shared/lib의 공개 API
// 링크 복사
export { copyLink } from "./copyLink";
// 로컬 저장소 만들기와 문자열 목록 파싱
export { createLocalStore, parseStringList } from "./createLocalStore";
// 이메일·전화 형식과 검사 함수
export { EMAIL_PATTERN, PHONE_PATTERN, validate } from "./validate";
// 두 앱이 같이 쓰는 훅과 안내 문구를 @mfg/hooks에서 다시 내보낸다.
export { ACTION_FAILED_MESSAGE, callAction, useActionFormLock, useOnline, useServiceWorker, useSubmitLock } from "@mfg/hooks";
