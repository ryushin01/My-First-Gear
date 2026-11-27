"use client";

import { useEffect } from "react";

/**
 * 재방문 오프라인용 서비스 워커를 등록한다. 개발 서버에서는 화면 갱신(HMR)과 겹치지 않도록 등록하지 않는다.
 * 등록에 실패해도(사파리 개인 정보 보호 모드 등) 화면은 그대로 쓴다.
 */
export function useServiceWorker(path = "/sw.js") {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register(path, { scope: "/" }).catch((error: unknown) => console.warn("[sw] 서비스 워커를 등록하지 못했습니다.", error));
  }, [path]);
}
