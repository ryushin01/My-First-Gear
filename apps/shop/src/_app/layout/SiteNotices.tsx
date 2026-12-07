// 연결 상태를 읽는 클라이언트 컴포넌트
"use client";

// 온라인 여부와 서비스 워커 등록 훅
import { useOnline, useServiceWorker } from "@/shared/lib";
// 데모 데이터 안내(서버 판은 DemoNotice.tsx, 정적 데모 빌드는 DemoNotice.demo.tsx가 대신한다)
import { DemoNotice } from "./DemoNotice";
/**
 * 모든 화면 위의 안내 두 가지와 재방문 오프라인용 서비스 워커 등록.
 * - 인터넷 연결이 끊기면 알린다(화면 전환 없이 바뀌므로 role="status", 영역은 늘 두고 내용만 바꾼다).
 * - 데모 데이터로 보는 동안 알린다(DemoNotice).
 */

export function SiteNotices() {
  // 지금 연결되어 있는지
  const online = useOnline();
  // 서비스 워커를 등록한다(프로덕션 빌드에서만 실제로 등록됨).
  useServiceWorker();

  return (
    <>
      {/* 영역(role="status")은 항상 그려 둔다. */}
      <div role="status" className="relative z-50">
        {/* 끊겼을 때만 안내 문구를 넣는다. */}
        {!online && (
          <p className="border-b border-cream/60 bg-ink px-5 py-2 text-center text-sm text-cream md:px-16">
            인터넷 연결이 끊겼습니다. 이 기기에 저장해 둔 화면을 보여 줍니다. 주문·저장은 연결되면 다시 해 주세요.
          </p>
        )}
      </div>
      {/* 데모 데이터 안내 */}
      <DemoNotice />
    </>
  );
}
