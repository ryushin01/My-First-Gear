"use client";

import { useOnline, useServiceWorker } from "@/shared/lib";

/**
 * 인터넷 연결이 끊기면 알린다(화면 전환 없이 바뀌므로 role="status"). 재방문 오프라인용 서비스 워커도 여기서 등록한다.
 * 안내 영역은 늘 두고 내용만 바꿔야 화면 읽기 프로그램이 바뀐 내용을 읽는다.
 */
export function OfflineNotice() {
  const online = useOnline();
  useServiceWorker();
  return (
    <div role="status" className="sk-offline-notice">
      {!online && <p>인터넷 연결이 끊겼습니다. 이 기기에 저장해 둔 화면을 보여 줍니다. 저장·변경은 연결되면 다시 해 주세요.</p>}
    </div>
  );
}
