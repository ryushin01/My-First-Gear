// 클라이언트 컴포넌트
"use client";

// 폼 제출 상태를 읽는 React 훅
import { useFormStatus } from "react-dom";
import type { ReactNode } from "react";
/** 제출 중에는 눌리지 않는 버튼 (중복 제출 방지) */

/** form을 주면 폼 밖에서도 그 폼을 제출하는 버튼이 된다. */
export function SubmitButton({ children, className = "is-primary", form }: { children: ReactNode; className?: string; form?: string }) {
  // 부모 폼이 제출 중인지
  const { pending } = useFormStatus();
  return (
    // 제출 중에는 로딩 표시를 하고 비활성화하며 보조기기에도 알린다.
    <button type="submit" form={form} className={`button ${className} ${pending ? "is-loading" : ""}`} disabled={pending} aria-disabled={pending}>
      {children}
    </button>
  );
}
