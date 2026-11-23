import type { Metadata } from "next";
import Image from "next/image";
import { StepLine } from "@/shared/ui";
import { DEMO_PASSWORD_HINT, LoginForm } from "@/features/auth";

export const loginMetadata: Metadata = { title: "로그인" };

type LoginPageProps = { searchParams: Promise<{ next?: string }> };

export async function LoginPage({ searchParams }: LoginPageProps) {
  const { next } = await searchParams;
  // 데모 비밀번호를 쓰는 동안에만 화면에 알려 준다.
  const hint = !process.env.MFG_ADMIN_PASSWORD || process.env.MFG_ADMIN_PASSWORD === DEMO_PASSWORD_HINT ? DEMO_PASSWORD_HINT : null;
  return (
    <main id="main" className="sk-login">
      <div className="sk-login__inner">
        <div className="sk-logo sk-logo--login">
          <Image src="/brand/logo.png" alt="My First Gear" width={36} height={36} className="sk-logo__mark" />
          <span className="sk-logo__type" aria-hidden="true">
            <span className="sk-logo__name">MFG</span>
            <StepLine className="sk-logo__line" />
            <span className="sk-logo__sub">Admin</span>
          </span>
        </div>
        <p className="sk-label sk-label--braced sk-fade" lang="en">
          Admin Login
        </p>
        <h1 className="sk-title sk-fade sk-fade--2">My First Gear 어드민</h1>
        <p className="sk-login__lead sk-fade sk-fade--2">포트폴리오 데모입니다. 데이터는 매일 새벽 처음 상태로 돌아갑니다.</p>
        <div className="sk-fade sk-fade--3">
          <LoginForm next={next ?? "/"} hint={hint} />
        </div>
      </div>
    </main>
  );
}
