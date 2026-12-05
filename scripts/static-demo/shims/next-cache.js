// 정적 데모 빌드에서 next/cache를 대신한다. 캐시는 없고, 데이터를 바꾼 액션이 부르는 갱신 함수는
// 화면에 "데모 데이터가 바뀌었다" 이벤트를 보내 브라우저 데모 화면이 다시 읽게 한다.
export const DEMO_CHANGE_EVENT = "mfg-demo-change";

function notify() {
  if (typeof window !== "undefined") queueMicrotask(() => window.dispatchEvent(new Event(DEMO_CHANGE_EVENT)));
}

export function cacheTag() {}
export function cacheLife() {}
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
