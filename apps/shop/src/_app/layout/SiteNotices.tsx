"use client";

import { useOnline, useServiceWorker } from "@/shared/lib";
import { DemoNotice } from "./DemoNotice";

/**
 * 모든 화면 위의 안내 두 가지와 재방문 오프라인용 서비스 워커 등록.
 * - 인터넷 연결이 끊기면 알린다(화면 전환 없이 바뀌므로 role="status", 영역은 늘 두고 내용만 바꾼다).
 * - 데모 데이터로 보는 동안 알린다(DemoNotice).
 */
export function SiteNotices() {
  const online = useOnline();
  useServiceWorker();

  return (
    <>
      <div role="status" className="relative z-50">
        {!online && (
          <p className="border-b border-cream/60 bg-ink px-5 py-2 text-center text-sm text-cream md:px-16">
            인터넷 연결이 끊겼습니다. 이 기기에 저장해 둔 화면을 보여 줍니다. 주문·저장은 연결되면 다시 해 주세요.
          </p>
        )}
      </div>
      <DemoNotice />
    </>
  );
}
