// 브라우저 저장소를 읽는 클라이언트 모듈
"use client";

// 외부 저장소 구독 훅
import { useSyncExternalStore } from "react";
// 로컬 저장소 만들기와 문자열 목록 정리 함수
import { createLocalStore, parseStringList } from "@/shared/lib";

/** 비교 목록 최대 개수 */
export const COMPARE_MAX = 4;
/** 최근 본 상품 최대 개수 */
const RECENT_MAX = 8;

/** 비교 목록 저장소(저장된 값은 최대 개수까지만 받는다). */
const compareStore = createLocalStore<string[]>("mfg:compare", [], (value) => parseStringList(value)?.slice(0, COMPARE_MAX) ?? null);
/** 최근 본 상품 저장소 */
const recentStore = createLocalStore<string[]>("mfg:recent", [], (value) => parseStringList(value)?.slice(0, RECENT_MAX) ?? null);

/** 비교 목록 (상품 slug, 최대 4개) */
export function useCompareList(): string[] {
  // 서버 렌더링에서는 서버용 초기값을 쓴다.
  return useSyncExternalStore(compareStore.subscribe, compareStore.get, compareStore.getServer);
}

/** 비교 목록에 넣거나 뺀다. 가득 차서 넣지 못하면 false */
export function toggleCompare(slug: string): boolean {
  const list = compareStore.get();
  // 이미 있으면 빼고
  if (list.includes(slug)) {
    compareStore.set(list.filter((s) => s !== slug));
    return true;
  }
  // 가득 찼으면 넣지 않는다.
  if (list.length >= COMPARE_MAX) return false;
  // 아니면 뒤에 넣는다.
  compareStore.set([...list, slug]);
  return true;
}

/** 비교 목록을 모두 비운다. */
export function clearCompare() {
  compareStore.set([]);
}

/** 최근 본 상품 (최근 것이 앞, 최대 8개) */
export function useRecentList(): string[] {
  return useSyncExternalStore(recentStore.subscribe, recentStore.get, recentStore.getServer);
}

/** 상품을 기록한다: 맨 앞에 넣고, 같은 상품은 중복을 없애고, 최대 개수까지만 남긴다. */
export function recordRecent(slug: string) {
  recentStore.set((list) => [slug, ...list.filter((s) => s !== slug)].slice(0, RECENT_MAX));
}
