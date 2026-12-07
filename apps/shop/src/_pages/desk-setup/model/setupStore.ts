// 클라이언트 모듈
"use client";

// 외부 저장소 구독 훅
import { useSyncExternalStore } from "react";
// 셋업 인코딩과 칸 목록, 타입
import { encodeSetup, setupSlots, type SetupSlotId, type SetupState } from "@mfg/catalog";
// 로컬 저장소 만들기
import { createLocalStore } from "@/shared/lib";
// 공유 값 되돌리기 도구
import { createShareUndo } from "@/shared/lib/share-undo";

/** 칸 이름을 키로, 상품 id 문자열을 값으로 가진 객체만 받는다. */
function isSetupState(value: unknown): value is SetupState {
  // 객체가 아니거나 배열이면 거절
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  // 모든 칸 이름이 알려진 칸이고 값이 문자열이어야 한다.
  return Object.entries(value).every(([slot, id]) => setupSlots.some((s) => s.id === slot) && typeof id === "string");
}

/** 저장된 값을 정리하는 함수(맞지 않으면 null) */
const parseSetup = (value: unknown) => (isSetupState(value) ? value : null);
/**
 * 셋업 저장소(처음에는 빈 셋업)
 * 공유 주소로 덮어쓰기 전의 셋업. 되돌리기에 쓴다.
 */
const store = createLocalStore<SetupState>("mfg:setup", {}, parseSetup);
const share = createShareUndo(store, "mfg:setup:previous", {
  parse: parseSetup,
  // 비어 있으면 남길 필요가 없다.
  isEmpty: (state) => Object.keys(state).length === 0,
  // 인코딩이 같으면 같은 셋업이다.
  same: (a, b) => encodeSetup(a) === encodeSetup(b),
});

/** 셋업 상태 훅 */
export function useSetupState(): SetupState {
  return useSyncExternalStore(store.subscribe, store.get, store.getServer);
}

/** 이전 셋업 훅 */
export const usePreviousSetup = share.usePrevious;

/** 칸에 상품을 고른다. */
export function pickSetupItem(slot: SetupSlotId, productId: string) {
  store.set((state) => ({ ...state, [slot]: productId }));
}

/** 칸의 상품을 뺀다. */
export function clearSetupItem(slot: SetupSlotId) {
  store.set((state) => {
    const next = { ...state };
    delete next[slot];
    return next;
  });
}

/** 공유 주소의 셋업으로 바꾼다. 고르던 셋업이 다르면 되돌릴 수 있게 남겨 둔다. */
export const applySharedSetup = share.apply;
export const restorePreviousSetup = share.restore;
export const dismissPreviousSetup = share.dismiss;

/** 셋업을 처음(빈 상태)으로 되돌린다. */
export function resetSetup() {
  store.set({});
}
