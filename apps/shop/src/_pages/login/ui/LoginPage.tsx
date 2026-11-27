"use client";

import { useSearchParams } from "next/navigation";
import { DemoLoginButton, LoginForm, SignupForm } from "@/features/auth";

/** ?next= 를 읽어 로그인·가입 뒤 돌아갈 곳을 정한다. */
export function AuthFormWithNext({ mode }: { mode: "login" | "signup" }) {
  const next = useSearchParams().get("next") ?? "/my";
  if (mode === "signup") return <SignupForm next={next} />;
  return (
    <div className="flex flex-col gap-8">
      <LoginForm next={next} />
      <DemoLoginButton next={next} />
    </div>
  );
}
