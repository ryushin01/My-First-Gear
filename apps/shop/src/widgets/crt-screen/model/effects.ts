// 클라이언트 모듈
"use client";

// 외부 저장소 구독 훅
import { useSyncExternalStore } from "react";

/** 저장소 키 */
const STORAGE_KEY = "mfg:fx";
/** 효과 값이 바뀌면 알릴 구독자들 */
const listeners = new Set<() => void>();

/** OS의 동작 줄이기 설정을 읽는다. */
function prefersReducedMotion() {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
}

/** 움직이는 효과(노이즈, 깜빡임, 타임코드)를 켤지. 저장한 값이 없으면 OS의 동작 줄이기 설정을 따른다. */
function read(): boolean {
  try {
    // 저장한 값이 있으면 그 값을 따른다.
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored) return stored === "on";
  } catch {
    // 저장소를 못 쓰면 OS 설정을 따른다.
  }
  // 저장한 값이 없으면 동작 줄이기를 켜지 않은 경우에만 효과를 켠다.
  return !prefersReducedMotion();
}

/** 문서에 효과 켜짐·꺼짐 표시를 한다(CSS가 이 표시로 움직임을 끈다). */
function apply(on: boolean) {
  document.documentElement.dataset.fx = on ? "on" : "off";
}

/** 효과를 켜거나 끈다. */
export function setEffects(on: boolean) {
  // 화면에 먼저 적용하고
  apply(on);
  // 저장소에도 적는다.
  try {
    window.localStorage.setItem(STORAGE_KEY, on ? "on" : "off");
  } catch {
    // 저장하지 못해도 이번 화면에서는 적용한다.
  }
  // 구독자에게 바뀌었다고 알린다.
  listeners.forEach((listener) => listener());
}

/** 구독을 시작할 때 현재 값을 문서에 적용하고, 해제 함수를 돌려준다. */
function subscribe(listener: () => void) {
  listeners.add(listener);
  apply(read());
  return () => listeners.delete(listener);
}

/** 효과 켜짐 상태 훅. 서버 렌더링에서는 켜진 것으로 본다. */
export function useEffectsOn(): boolean {
  return useSyncExternalStore(subscribe, read, () => true);
}
