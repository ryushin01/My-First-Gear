// 로고와 계단 밑줄
import { BrandLogo, StepLine } from "@/shared/ui";
// 로그인 폼과 데모 비밀번호 안내
import { DEMO_PASSWORD_HINT, LoginForm, usesDemoPassword } from "@/features/auth";

/** 주소의 next(로그인 뒤 돌아갈 곳)를 받는 속성 타입 */
type LoginPageProps = { searchParams: Promise<{ next?: string }> };

/** 로그인 화면(서버 컴포넌트) */
export async function LoginPage({ searchParams }: LoginPageProps) {
  // next를 읽는다.
  // 데모 비밀번호를 쓰는 동안에만 화면에 알려 준다.
  const { next } = await searchParams;
  const hint = usesDemoPassword() ? DEMO_PASSWORD_HINT : null;
  return (
    // 본문 영역(바로가기 링크의 도착지 main)
    <main id="main" className="sk-login">
      <div className="sk-login__inner">
        {/* 로고와 "MFG Admin" 글자(글자는 이미지 이름과 겹쳐 읽히지 않게 숨김) */}
        <div className="sk-logo sk-logo--login">
          <BrandLogo alt="My First Gear" size={36} className="sk-logo__mark" />
          <span className="sk-logo__type" aria-hidden="true">
            <span className="sk-logo__name">MFG</span>
            <StepLine className="sk-logo__line" />
            <span className="sk-logo__sub">Admin</span>
          </span>
        </div>
        {/* 영문 라벨(lang="en") */}
        <p className="sk-label sk-label--braced sk-fade" lang="en">
          Admin Login
        </p>
        {/* 제목 */}
        <h1 className="sk-title sk-fade sk-fade--2">My First Gear 어드민</h1>
        {/* 안내 문구: 화면 위 버튼으로 데이터를 처음 상태로 되돌린다. */}
        <p className="sk-login__lead sk-fade sk-fade--2">포트폴리오 데모입니다. 바꾼 내용은 화면 위 “데모 데이터 처음 상태로” 버튼으로 되돌립니다.</p>
        <div className="sk-fade sk-fade--3">
          {/* 로그인 폼. next가 없으면 대시보드(/)로 보낸다. */}
          <LoginForm next={next ?? "/"} hint={hint} />
        </div>
      </div>
    </main>
  );
}
