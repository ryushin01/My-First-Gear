// 브라우저가 인터넷에 연결되어 있는지 알려 주는 훅. 끊기면 화면 위에 오프라인 안내를 띄울 때 쓴다.
"use client";
// useSyncExternalStore: React 바깥의 값(여기서는 navigator.onLine)을 안전하게 구독하는 공식 훅.
// useState + useEffect로 직접 베끼면 하이드레이션 순간에 값이 어긋날 수 있는데, 이 훅은 서버 값과 클라이언트 값을 따로 받아 이를 막는다.
import { useSyncExternalStore } from "react";

/** 구독 함수: 값이 바뀔 수 있는 순간(online·offline 이벤트)에 onChange를 부르게 하고, 구독을 끊는 함수를 돌려준다. */
function subscribe(onChange: () => void) {
  // 리스너 두 개를 signal 하나로 묶어, abort() 한 번에 함께 뗀다.
  const controller = new AbortController();
  window.addEventListener("online", onChange, { signal: controller.signal });
  window.addEventListener("offline", onChange, { signal: controller.signal });
  return () => controller.abort();
}

/** 브라우저가 인터넷에 연결되어 있는지(navigator.onLine). 서버에서 그릴 때는 연결된 것으로 본다. */
export function useOnline(): boolean {
  return useSyncExternalStore(
    // 1) 구독 함수
    subscribe,
    // 2) 브라우저에서 지금 값을 읽는 함수
    () => navigator.onLine,
    // 3) 서버 렌더링·하이드레이션 때 쓸 값. 서버는 연결 상태를 모르므로 "연결됨"으로 그린다.
    () => true,
  );
}
