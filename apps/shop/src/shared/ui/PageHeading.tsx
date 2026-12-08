// 자식 타입
import type { ReactNode } from "react";

/** 채널 라벨과 큰 세리프 제목 */
export function PageHeading({ label, title, children }: { label: string; title: string; children?: ReactNode }) {
  return (
    // 화면 머리말 영역
    <header className="flex flex-col gap-3">
      {/* 대괄호로 싼 라벨 */}
      <p className="mono-label">[{label}]</p>
      {/* 큰 제목(h1) */}
      <h1 className="font-display text-5xl leading-none md:text-7xl">{title}</h1>
      {/* 설명 문구가 있으면 보인다. */}
      {children && <p className="max-w-2xl text-mute-100">{children}</p>}
    </header>
  );
}
