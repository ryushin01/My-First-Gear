// 주소 읽기를 쓰는 클라이언트 컴포넌트
"use client";

// 주소의 쿼리 읽기 훅
import { useSearchParams } from "next/navigation";
// 로그인·가입·데모 로그인 폼
import { DemoLoginButton, LoginForm, SignupForm } from "@/features/auth";

/** ?next= 를 읽어 로그인·가입 뒤 돌아갈 곳을 정한다. */
/** mode가 가입이면 가입 폼, 로그인이면 로그인 폼과 데모 로그인 버튼 */
export function AuthFormWithNext({ mode }: { mode: "login" | "signup" }) {
  // 돌아갈 곳이 없으면 마이페이지(/my)로 간다.
  const next = useSearchParams().get("next") ?? "/my";
  if (mode === "signup") return <SignupForm next={next} />;
  return (
    <div className="flex flex-col gap-8">
      <LoginForm next={next} />
      <DemoLoginButton next={next} />
    </div>
  );
}
