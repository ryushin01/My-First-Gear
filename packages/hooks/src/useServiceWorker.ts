// 재방문 오프라인용 서비스 워커를 등록하는 훅.
// 서비스 워커는 브라우저와 네트워크 사이에 끼는 작은 스크립트다(public/sw.js). 한 번 방문한 화면·파일을 저장해 두었다가
// 인터넷이 끊긴 채 다시 와도 그 저장본을 보여 준다.
"use client";

import { useEffect } from "react";

/**
 * 재방문 오프라인용 서비스 워커를 등록한다. 개발 서버에서는 화면 갱신(HMR)과 겹치지 않도록 등록하지 않는다.
 * 등록에 실패해도(사파리 개인 정보 보호 모드 등) 화면은 그대로 쓴다.
 */
export function useServiceWorker(path = "/sw.js") {
  // 등록은 브라우저에서만, 그리고 첫 그리기가 끝난 뒤에 하면 되므로 이펙트에서 한다.
  useEffect(() => {
    // 개발 모드이거나 서비스 워커를 모르는 브라우저면 아무것도 하지 않는다. "in" 검사는 속성이 있는지 본다.
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    // register는 Promise를 돌려준다. 실패를 잡지 않으면 "처리되지 않은 거부" 오류가 되므로 catch로 경고만 남긴다.
    navigator.serviceWorker.register(path, { scope: "/" }).catch((error: unknown) => console.warn("[sw] 서비스 워커를 등록하지 못했습니다.", error));
    // 경로가 바뀔 일은 거의 없지만, 이펙트가 쓰는 값이므로 의존성에 넣는다.
  }, [path]);
}
