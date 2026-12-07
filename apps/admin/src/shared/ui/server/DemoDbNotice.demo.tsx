// 브라우저에서 도는 클라이언트 컴포넌트
"use client";
// 정적 데모 빌드(Cloudflare Workers(정적 자산))의 안내: 서버 없이 이 브라우저 안의 DB(PGlite, IndexedDB)로 돈다는 것과 데이터 초기화.

// 초기화 중인지 상태를 위한 훅
import { useState } from "react";
// 브라우저 DB, 초기화 함수, 시작 데이터 넣기
import { getDb, resetDemoData, seedDemoOrders } from "@mfg/db";

export function DemoDbNotice() {
  // 초기화하는 동안 버튼을 잠근다.
  const [busy, setBusy] = useState(false);

  // 데이터를 처음 상태로 되돌린다.
  async function reset() {
    // 서버의 매일 데모 초기화와 같은 함수로 되돌리고, 브라우저 데모의 시작 주문·상담을 다시 넣는다.
    setBusy(true);
    await resetDemoData(getDb());
    await seedDemoOrders(getDb());
    // 화면을 다시 불러와 새 데이터로 그린다.
    window.location.reload();
  }

  return (
    // 이름을 가진 보조 영역(aside)
    <aside aria-label="데모 안내" className="sk-demo-notice">
      <p>
        {/* 브라우저에만 데이터가 남는다는 안내(쇼핑몰 데모와 DB를 나누지 않음) */}
        <strong>브라우저 데모입니다.</strong> 서버 없이 이 브라우저 안의 데모 DB(시드 상품·회원·주문)로 동작하며, 바꾼 내용은 이 브라우저에만
        남습니다. 쇼핑몰 데모와는 데이터를 나누지 않습니다.{" "}
        <button type="button" className="button is-small is-link is-light" onClick={reset} disabled={busy}>
          {busy ? "되돌리는 중…" : "데모 데이터 처음 상태로"}
        </button>
      </p>
    </aside>
  );
}
