"use client";

import { useEffect, useState } from "react";
import { useOnline, useServiceWorker } from "@/shared/lib";

function isDemoStatus(body: unknown): body is { demo: boolean } {
  return typeof body === "object" && body !== null && "demo" in body && typeof body.demo === "boolean";
}

/**
 * 모든 화면 위의 안내 두 가지와 재방문 오프라인용 서비스 워커 등록.
 * - 인터넷 연결이 끊기면 알린다(화면 전환 없이 바뀌므로 role="status", 영역은 늘 두고 내용만 바꾼다).
 * - 서버가 임시 데모 DB를 쓰는 동안(.env 없음, DB 끊김) 바꾼 내용이 서버를 다시 켜면 처음 상태로 돌아간다고 알린다.
 */
export function SiteNotices() {
  const online = useOnline();
  const [demoDb, setDemoDb] = useState(false);
  useServiceWorker();

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/demo-status", { cache: "no-store", signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((body: unknown) => {
        if (isDemoStatus(body)) setDemoDb(body.demo);
      })
      .catch(() => {}); // 연결이 끊겼으면 묻지 않는다(끊김 안내가 대신 보인다).
    return () => controller.abort();
  }, []);

  return (
    <>
      <div role="status" className="relative z-50">
        {!online && (
          <p className="border-b border-cream/60 bg-ink px-5 py-2 text-center text-sm text-cream md:px-16">
            인터넷 연결이 끊겼습니다. 이 기기에 저장해 둔 화면을 보여 줍니다. 주문·저장은 연결되면 다시 해 주세요.
          </p>
        )}
      </div>
      {demoDb && (
        <aside
          aria-label="데모 DB 안내"
          className="relative z-50 border-b border-dashed border-cream/40 bg-ink-deep px-5 py-2 text-sm text-mute-100 md:px-16"
        >
          <p>
            <strong className="text-cream">데모 DB로 보고 있습니다.</strong> DB에 연결하지 못해 서버 안의 임시 데모 DB(시드 상품·데모 회원)를 씁니다.
            주문·가입한 내용은 서버를 다시 켜면 처음 상태로 돌아갑니다.
          </p>
        </aside>
      )}
    </>
  );
}
