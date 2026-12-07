"use client";
import { useSyncExternalStore } from "react";

function subscribe(onChange: () => void) {
  const controller = new AbortController();
  window.addEventListener("online", onChange, { signal: controller.signal });
  window.addEventListener("offline", onChange, { signal: controller.signal });
  return () => controller.abort();
}

/** 브라우저가 인터넷에 연결되어 있는지(navigator.onLine). 서버에서 그릴 때는 연결된 것으로 본다. */
export function useOnline(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => navigator.onLine,
    () => true,
  );
}
