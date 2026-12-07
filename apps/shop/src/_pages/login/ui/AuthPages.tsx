// 제목 정보 타입
import type { Metadata } from "next";
// 주소 읽기를 기다리는 동안 보일 자리를 위한 Suspense
import { Suspense } from "react";
// 페이지 제목
import { PageHeading } from "@/shared/ui";
// HUD 화면 틀
import { CrtScreen } from "@/widgets/crt-screen";
// ?next= 를 읽는 로그인·가입 폼
import { AuthFormWithNext } from "./LoginPage";

/** 탭 제목. 로그인·가입 화면은 검색에 노출하지 않는다. */
export const loginMetadata: Metadata = { title: "로그인", robots: { index: false } };
export const signupMetadata: Metadata = { title: "회원 가입", robots: { index: false } };

/** 로그인 화면 */
export function LoginPage() {
  return (
    // 화면 틀 이름은 "LOGIN"
    <CrtScreen source="LOGIN">
      <div className="flex flex-col gap-10 py-10">
        <PageHeading label="Login" title="로그인">
          {/* 로그인하면 할 수 있는 것과 비회원 주문도 된다는 안내 */}
          로그인하면 후기와 질문을 남기고, 주문 내역·저장한 견적·찜을 마이페이지에서 볼 수 있습니다. 비회원 주문도 그대로 됩니다.
        </PageHeading>
        {/* 주소를 읽는 동안은 아무것도 보이지 않는다. */}
        <Suspense fallback={null}>
          {/* 로그인 폼 */}
          <AuthFormWithNext mode="login" />
        </Suspense>
      </div>
    </CrtScreen>
  );
}

/** 회원 가입 화면 */
export function SignupPage() {
  return (
    // 화면 틀 이름은 "SIGN UP"
    <CrtScreen source="SIGN UP">
      <div className="flex flex-col gap-10 py-10">
        <PageHeading label="Sign up" title="회원 가입">
          {/* 필수 입력 표시(*) 안내 */}
          <span className="text-brand">*</span> 표시는 꼭 입력해야 하는 항목입니다.
        </PageHeading>
        <Suspense fallback={null}>
          {/* 가입 폼 */}
          <AuthFormWithNext mode="signup" />
        </Suspense>
      </div>
    </CrtScreen>
  );
}
