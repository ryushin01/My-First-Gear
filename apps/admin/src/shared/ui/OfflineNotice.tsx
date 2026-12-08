// 브라우저 훅을 쓰는 클라이언트 컴포넌트
"use client";

// 온라인 여부와 서비스 워커 등록 훅
import { useOnline, useServiceWorker } from "@/shared/lib";

/**
 * 인터넷 연결이 끊기면 알린다(화면 전환 없이 바뀌므로 role="status"). 재방문 오프라인용 서비스 워커도 여기서 등록한다.
 * 안내 영역은 늘 두고 내용만 바꿔야 화면 읽기 프로그램이 바뀐 내용을 읽는다.
 */
export function OfflineNotice() {
  // 지금 연결되어 있는지
  const online = useOnline();
  // 서비스 워커를 등록한다(프로덕션 빌드에서만 실제로 등록됨).
  useServiceWorker();
  return (
    // 영역(role="status")은 항상 그려 둔다.
    <div role="status" className="sk-offline-notice">
      {/* 끊겼을 때만 안내 문구를 넣는다. */}
      {!online && <p>인터넷 연결이 끊겼습니다. 이 기기에 저장해 둔 화면을 보여 줍니다. 저장·변경은 연결되면 다시 해 주세요.</p>}
    </div>
  );
}
