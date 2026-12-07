// 제목 정보 타입
import type { Metadata } from "next";
// 서버 렌더링을 기다리는 동안 보일 자리를 위한 Suspense
import { Suspense } from "react";
// HUD 화면 틀
import { CrtScreen } from "@/widgets/crt-screen";
// 마이페이지 내용
import { MyContent } from "./MyContent";

/** 탭 제목과 검색 제외(개인 화면이라 색인하지 않는다). */
export const myMetadata: Metadata = { title: "마이페이지", robots: { index: false } };

/** 마이페이지 화면 */
export function MyPage() {
  // 화면 틀 이름은 "MY CHANNEL"
  return (
    // 내용을 그리는 동안 "Tuning…" 문구를 보인다.
    <CrtScreen source="MY CHANNEL">
      <Suspense fallback={<p className="py-24 text-center font-mono text-xs uppercase text-label">Tuning…</p>}>
        <MyContent />
      </Suspense>
    </CrtScreen>
  );
}
