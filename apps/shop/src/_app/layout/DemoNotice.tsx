"use client";

import { useEffect, useState } from "react";

function isDemoStatus(body: unknown): body is { demo: boolean } {
  return typeof body === "object" && body !== null && "demo" in body && typeof body.demo === "boolean";
}

/** 서버가 임시 데모 DB를 쓰는 동안(.env 없음, DB 끊김) 바꾼 내용이 서버를 다시 켜면 처음 상태로 돌아간다고 알린다. */
export function DemoNotice() {
  const [demoDb, setDemoDb] = useState(false);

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

  if (!demoDb) return null;
  return (
    <aside
      aria-label="데모 DB 안내"
      className="relative z-50 border-b border-dashed border-cream/40 bg-ink-deep px-5 py-2 text-sm text-mute-100 md:px-16"
    >
      <p>
        <strong className="text-cream">데모 DB로 보고 있습니다.</strong> DB에 연결하지 못해 서버 안의 임시 데모 DB(시드 상품·데모 회원)를 씁니다.
        주문·가입한 내용은 서버를 다시 켜면 처음 상태로 돌아갑니다.
      </p>
    </aside>
  );
}
