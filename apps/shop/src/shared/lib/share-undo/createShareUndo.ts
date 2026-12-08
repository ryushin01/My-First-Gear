// 클라이언트 전용 모듈
"use client";

// 외부 저장소 구독 훅
import { useSyncExternalStore } from "react";
// 로컬 저장소 만들기
import { createLocalStore } from "../createLocalStore";

/** 로컬 저장소 타입 */
type LocalStore<T> = ReturnType<typeof createLocalStore<T>>;

/**
 * 되돌리기 설정
 * 저장된 "이전 값"을 정리하는 함수 (createLocalStore의 parse와 같다)
 */
type ShareUndoOptions<T> = {
  parse: (value: unknown) => T | null;
  // 비어 있는 값이면 남길 필요가 없다
  isEmpty: (value: T) => boolean;
  // 공유 값과 지금 값이 같으면 바꾸지 않는다
  same: (a: T, b: T) => boolean;
};

/**
 * 공유 주소로 받은 값으로 바꾸면서, 고르던 값을 따로 남겨 "이전 ○○으로 되돌리기"를 할 수 있게 한다. (PC 견적, 데스크 셋업)
 * 화면은 적용한 뒤 주소에서 공유 값을 지워, 새로 고쳐도 고친 내용을 다시 덮어쓰지 않게 한다.
 */
export function createShareUndo<T>(store: LocalStore<T>, previousKey: string, { parse, isEmpty, same }: ShareUndoOptions<T>) {
  // 이전 값을 담는 저장소(처음에는 null)
  const previous = createLocalStore<T | null>(previousKey, null, parse);
  return {
    // 이전 값을 읽는 훅
    usePrevious(): T | null {
      return useSyncExternalStore(previous.subscribe, previous.get, previous.getServer);
    },
    // 공유 값을 적용한다.
    apply(next: T) {
      // 지금 값이 공유 값과 같으면 아무것도 하지 않는다.
      const current = store.get();
      if (same(current, next)) return;
      // 고르던 값이 비어 있지 않을 때만 이전 값으로 남긴다.
      previous.set(isEmpty(current) ? null : current);
      // 공유 값으로 바꾼다.
      store.set(next);
    },
    // 이전 값으로 되돌린다.
    restore() {
      const saved = previous.get();
      // 남겨 둔 것이 없으면 아무것도 하지 않는다.
      if (!saved) return;
      // 이전 값을 되살리고
      store.set(saved);
      // 남겨 둔 것을 비운다.
      previous.set(null);
    },
    // 되돌리기 안내를 닫는다(남겨 둔 값만 지운다).
    dismiss() {
      previous.set(null);
    },
  };
}
