// 클라이언트 컴포넌트
"use client";

// 상태·효과 훅
import { useEffect, useState } from "react";

/** 서버 응답이 { demo: boolean } 모양인지 확인하는 타입 가드(단언 대신) */
function isDemoStatus(body: unknown): body is { demo: boolean } {
  return typeof body === "object" && body !== null && "demo" in body && typeof body.demo === "boolean";
}

/** 서버가 임시 데모 DB를 쓰는 동안(.env 없음, DB 끊김) 바꾼 내용이 서버를 다시 켜면 처음 상태로 돌아간다고 알린다. */
export function DemoNotice() {
  // 데모 DB를 쓰는지(처음에는 아니라고 본다)
  const [demoDb, setDemoDb] = useState(false);

  useEffect(() => {
    // 화면에서 사라지면 요청을 취소한다.
    const controller = new AbortController();
    // 서버에 데모 DB 여부를 묻는다(캐시하지 않음).
    fetch("/api/demo-status", { cache: "no-store", signal: controller.signal })
      // 응답이 성공이면 JSON으로 읽는다.
      .then((response) => (response.ok ? response.json() : null))
      .then((body: unknown) => {
        // 올바른 모양이면 그 값을 상태로 둔다.
        if (isDemoStatus(body)) setDemoDb(body.demo);
      })
      // 연결이 끊겼으면 묻지 않는다(끊김 안내가 대신 보인다).
      .catch(() => {});
    return () => controller.abort();
  }, []);

  // 데모 DB가 아니면 아무것도 그리지 않는다.
  if (!demoDb) return null;
  return (
    <aside
      // 이름을 가진 보조 영역(aside)
      aria-label="데모 DB 안내"
      className="relative z-50 border-b border-dashed border-cream/40 bg-ink-deep px-5 py-2 text-sm text-mute-100 md:px-16"
    >
      {/* 서버를 다시 켜면 처음 상태로 돌아간다는 안내 */}
      <p>
        <strong className="text-cream">데모 DB로 보고 있습니다.</strong> DB에 연결하지 못해 서버 안의 임시 데모 DB(시드 상품·데모 회원)를 씁니다.
        주문·가입한 내용은 서버를 다시 켜면 처음 상태로 돌아갑니다.
      </p>
    </aside>
  );
}
