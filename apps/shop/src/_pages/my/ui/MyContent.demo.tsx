// 마이페이지 내용의 정적 데모판(*.demo.tsx)
// 브라우저에서 도는 클라이언트 컴포넌트
"use client";

// 정적 데모 빌드: 회원 세션·DB가 브라우저에 있으므로 원래 서버 컴포넌트(MyContent.tsx)를 브라우저에서 돌려 그린다.
// 서버 컴포넌트를 브라우저에서 그리는 훅
import { useClientRender } from "@mfg/hooks";
// 원래 서버 컴포넌트
import { MyContent as render } from "./MyContent";

/** 마이페이지 내용 */
export function MyContent() {
  // 그리는 동안에는 "Tuning…" 문구를 보인다.
  return useClientRender(render, "my") ?? <p className="py-24 text-center font-mono text-xs uppercase text-label">Tuning…</p>;
}
