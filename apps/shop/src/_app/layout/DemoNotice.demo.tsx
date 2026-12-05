"use client";

// 정적 데모 빌드(Cloudflare Workers(정적 자산))의 안내: 서버 없이 이 브라우저 안의 DB(PGlite, IndexedDB)로 돈다는 것과 데이터 초기화.
import { useState } from "react";
import { getDb, resetDemoData, seedDemoOrders } from "@mfg/db";

export function DemoNotice() {
  const [busy, setBusy] = useState(false);

  async function reset() {
    setBusy(true);
    // 서버의 매일 데모 초기화와 같은 함수로 되돌리고, 브라우저 데모의 시작 주문·상담을 다시 넣는다.
    await resetDemoData(getDb());
    await seedDemoOrders(getDb());
    window.location.reload();
  }

  return (
    <aside
      aria-label="데모 안내"
      className="relative z-50 flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-dashed border-cream/40 bg-ink-deep px-5 py-2 text-sm text-mute-100 md:px-16"
    >
      <p>
        <strong className="text-cream">브라우저 데모입니다.</strong> 서버 없이 이 브라우저 안의 데모 DB(시드 상품·데모 회원)로 동작하며, 주문·가입한
        내용은 이 브라우저에만 남습니다.
      </p>
      <button type="button" onClick={reset} disabled={busy} className="min-h-11 underline underline-offset-4 hover:text-cream">
        {busy ? "되돌리는 중…" : "데모 데이터 처음 상태로"}
      </button>
    </aside>
  );
}
