"use client";

// 정적 데모 빌드: 회원 세션·DB가 브라우저에 있으므로 원래 서버 컴포넌트(MyContent.tsx)를 브라우저에서 돌려 그린다.
import { useClientRender } from "@mfg/hooks";
import { MyContent as render } from "./MyContent";

export function MyContent() {
  return useClientRender(render, "my") ?? <p className="py-24 text-center font-mono text-xs uppercase text-label">Tuning…</p>;
}
