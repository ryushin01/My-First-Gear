// 외부 값(쿠키)을 구독하는 클라이언트 모듈
"use client";

// 외부 저장소 구독 훅
import { useSyncExternalStore } from "react";
// 회원 이름 쿠키 이름
import { MEMBER_COOKIE } from "./cookie";

/** 회원 변경 알림 이벤트 이름 */
const EVENT = "mfg:member";

/** 화면 표시용 쿠키의 회원 이름. 로그아웃하면 서버가 지운다. */
export function readMemberName(): string | null {
  // 쿠키에서 회원 이름 쿠키를 찾고
  const match = document.cookie.split("; ").find((part) => part.startsWith(`${MEMBER_COOKIE}=`));
  // 없으면 null
  if (!match) return null;
  try {
    // 서버가 두 번 인코딩해 보낸 값을 풀어 이름을 읽는다.
    return decodeURIComponent(decodeURIComponent(match.slice(MEMBER_COOKIE.length + 1))) || null;
  } catch {
    // 풀지 못하면 null
    return null;
  }
}

/** 쿠키가 바뀌었다는 이벤트와 창 초점이 돌아올 때(다른 탭에서 로그인·로그아웃했을 수 있음) 다시 읽게 한다. */
function subscribe(onChange: () => void) {
  // AbortController 하나로 두 리스너를 한꺼번에 해제한다.
  const controller = new AbortController();
  window.addEventListener(EVENT, onChange, { signal: controller.signal });
  window.addEventListener("focus", onChange, { signal: controller.signal });
  return () => controller.abort();
}

/** 로그인한 회원 이름. 로그인 전이거나 서버 렌더링 중이면 null */
export function useMemberName(): string | null {
  return useSyncExternalStore(subscribe, readMemberName, () => null);
}

/** 로그인·로그아웃 뒤 화면의 회원 표시를 갱신한다. */
export function notifyMemberChanged() {
  window.dispatchEvent(new Event(EVENT));
}
