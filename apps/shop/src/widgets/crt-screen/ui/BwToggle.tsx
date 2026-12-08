// 클라이언트 컴포넌트
"use client";

// 외부 저장소 구독 훅
import { useSyncExternalStore } from "react";
// ON/OFF 표시
import { SwitchMark } from "./SwitchMark";

/** 저장소 키 */
const STORAGE_KEY = "mfg:bw";
/** 흑백 값이 바뀌면 알릴 구독자들 */
const listeners = new Set<() => void>();

/** 저장된 흑백 여부를 읽는다. */
function read(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "on";
  } catch {
    // 저장소를 못 쓰면 문서의 표시를 따른다.
    return document.documentElement.dataset.bw === "on";
  }
}

/** 흑백을 켜거나 끈다. */
function write(on: boolean) {
  // 문서에 표시를 하고(CSS가 화면을 흑백으로 바꾼다)
  document.documentElement.dataset.bw = on ? "on" : "off";
  try {
    // 저장소에도 적는다.
    window.localStorage.setItem(STORAGE_KEY, on ? "on" : "off");
  } catch {
    // 저장이 막혀 있어도 이번 화면에서는 토글이 동작한다.
  }
  // 구독자에게 알린다.
  listeners.forEach((listener) => listener());
}

/** 구독을 시작할 때 저장된 값을 문서에 적용하고, 해제 함수를 돌려준다. */
function subscribe(listener: () => void) {
  listeners.add(listener);
  document.documentElement.dataset.bw = read() ? "on" : "off";
  return () => listeners.delete(listener);
}

/** 화면 전체를 흑백으로 바꾸는 토글. 상태는 aria-pressed로 알린다. */
export function BwToggle() {
  // 서버 렌더링에서는 꺼진 것으로 본다.
  const on = useSyncExternalStore(subscribe, read, () => false);

  return (
    <button
      type="button"
      // 눌림 상태를 보조기기에 알린다.
      aria-pressed={on}
      // 누르면 반대로 바꾼다.
      onClick={() => write(!on)}
      className="inline-flex min-h-8 items-center gap-2 justify-self-start font-mono uppercase text-label hover:text-cream"
    >
      B&amp;W
      <SwitchMark on={on} />
    </button>
  );
}
