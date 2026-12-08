/**
 * 정적 데모 빌드에서 next/cache를 대신한다. 캐시는 없고, 데이터를 바꾼 액션이 부르는 갱신 함수는
 * 화면에 "데모 데이터가 바뀌었다" 이벤트를 보내 브라우저 데모 화면이 다시 읽게 한다.
 * 화면에 보내는 이벤트 이름
 */
export const DEMO_CHANGE_EVENT = "mfg-demo-change";

/** 브라우저에서만, 현재 작업이 끝난 직후 이벤트를 보낸다. */
function notify() {
  if (typeof window !== "undefined") queueMicrotask(() => window.dispatchEvent(new Event(DEMO_CHANGE_EVENT)));
}

/** 캐시 태그·수명 지정은 캐시가 없으므로 아무것도 하지 않는다. */
export function cacheTag() {}
export function cacheLife() {}
/** 갱신 함수들은 모두 "바뀌었다" 이벤트를 보낸다. */
export function updateTag() {
  notify();
}
export function revalidateTag() {
  notify();
}
export function revalidatePath() {
  notify();
}
export function refresh() {
  notify();
}
