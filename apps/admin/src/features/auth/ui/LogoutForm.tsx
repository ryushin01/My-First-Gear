// 클라이언트 컴포넌트
"use client";

// 자식 타입
import type { ReactNode } from "react";
// 로그아웃 서버 액션
import { logoutAction } from "../api/actions";

/** 로그아웃 폼. 클라이언트 컴포넌트로 두어 정적 데모 빌드(서버 액션 없이 브라우저에서 같은 함수를 부름)에서도 그대로 쓴다. */
export function LogoutForm({ children }: { children: ReactNode }) {
  return (
    // 제출하면 로그아웃 액션이 실행된다. 버튼 모양은 자식으로 받는다.
    <form action={logoutAction} className="sk-logout">
      {children}
    </form>
  );
}
