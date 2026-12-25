// 폼 상태를 쓰는 클라이언트 컴포넌트
"use client";

// 링크
import Link from "next/link";
// 상태·효과·고유 id·참조 훅
import { useActionState, useEffect, useId, useRef, useState } from "react";
// 견적 지우기(로그아웃용)
import { forgetBuild } from "@/entities/build";
// 장바구니 비우기(로그아웃용)
import { clearCart } from "@/entities/cart";
// 남은 저장 보내기, 회원 표시 갱신
import { flushMemberSaves, notifyMemberChanged } from "@/entities/member";
// 서버 액션 호출 도우미와 중복 제출 잠금
import { callAction, useActionFormLock } from "@/shared/lib";
// 오류 요약과 입력 칸
import { ErrorSummary, TextField } from "@/shared/ui";
// 로그인·데모 로그인·로그아웃·가입 서버 액션과 상태 타입
import { demoLoginAction, loginAction, logoutAction, signupAction, type AuthState } from "../api/actions";

/** 클라이언트 상태를 모두 버리는 전체 페이지 이동 (로그인 상태가 바뀔 때만 쓴다) */
function hardNavigate(path: string) {
  window.location.href = new URL(path, window.location.origin).href;
}

// 로그인 상태가 바뀌면 전체 페이지를 다시 불러온다.
// Cache Components는 이전 화면을 숨겨 두었다가 다시 보여 주므로, 로그인 전 화면이 남지 않게 한다.
function useAfterAuth(state: AuthState) {
  // 오류 요약이 들어 있는 영역 참조(초점을 옮길 때 쓴다)
  const summaryRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // 결과가 오면
    if (!state) return;
    // 성공하면 회원 표시를 갱신하고 이동할 곳(없으면 마이페이지)으로 전체 페이지 이동한다.
    if (state.ok) {
      notifyMemberChanged();
      hardNavigate(state.next ?? "/my");
    } else {
      // 실패하면 오류 요약(또는 알림)으로 초점을 옮긴다.
      summaryRef.current?.querySelector<HTMLElement>(".error-summary, [role=alert]")?.focus();
    }
  }, [state]);
  return summaryRef;
}

/** 결과가 실패일 때만 보이는 안내: 칸별 오류가 있으면 오류 요약, 없으면 알림 한 줄 */
function Feedback({ state, titleId }: { state: AuthState; titleId: string }) {
  if (!state || state.ok) return null;
  if (state.errors && Object.keys(state.errors).length) return <ErrorSummary errors={state.errors} titleId={titleId} />;
  return (
    <p role="alert" tabIndex={-1} className="rounded-md border border-brand/60 p-4 text-brand">
      {state.message}
    </p>
  );
}

/** 제출 버튼 공통 모양 */
const submitClass = "min-h-12 rounded-md bg-cream px-6 font-medium text-ink hover:bg-white disabled:cursor-wait disabled:opacity-60";

/** 로그인 폼 */
export function LoginForm({ next }: { next: string }) {
  // 액션 결과 상태와 진행 중 여부
  const [state, action, pending] = useActionState(loginAction, null);
  // 성공하면 화면을 떠나므로 잠금 유지
  const guardSubmit = useActionFormLock(state, true);
  // 결과를 받은 뒤 이동·초점을 처리한다.
  const ref = useAfterAuth(state);
  const titleId = useId();
  return (
    <form action={action} onSubmit={guardSubmit} noValidate className="flex max-w-md flex-col gap-4">
      <div ref={ref}>
        <Feedback state={state} titleId={titleId} />
      </div>
      <input type="hidden" name="next" value={next} />
      {/*
        로그인 뒤 갈 곳을 숨겨 보낸다.
        이메일 칸: 실패 뒤에는 입력했던 값을 채운다.
      */}
      <TextField
        id="email"
        label="이메일"
        type="email"
        autoComplete="email"
        required
        defaultValue={state?.values?.email}
        error={state?.errors?.email}
      />
      {/* 비밀번호 칸(저장된 비밀번호를 채울 수 있게 autoComplete) */}
      <TextField id="password" label="비밀번호" type="password" autoComplete="current-password" required error={state?.errors?.password} />
      {/* 공개 데모 계정 안내 */}
      <p className="text-sm text-mute-200">
        데모 계정: <code className="font-mono text-cream">demo@myfirstgear.dev</code> / <code className="font-mono text-cream">demo1234</code>
      </p>
      <button type="submit" disabled={pending} className={submitClass}>
        {pending ? "로그인 중…" : "로그인"}
      </button>
      <p className="text-sm text-mute-100">
        처음이신가요?{" "}
        <Link href={`/signup?next=${encodeURIComponent(next)}`} className="underline">
          회원 가입
        </Link>
      </p>
    </form>
  );
}

/** 공개 데모 계정으로 바로 들어가는 버튼. 데모 데이터는 화면 위 버튼으로 처음 상태로 되돌린다. */
export function DemoLoginButton({ next }: { next: string }) {
  const [state, action, pending] = useActionState(demoLoginAction, null);
  const guardSubmit = useActionFormLock(state, true);
  const ref = useAfterAuth(state);
  const titleId = useId();
  return (
    <form action={action} onSubmit={guardSubmit} className="flex max-w-md flex-col gap-2">
      <div ref={ref}>
        <Feedback state={state} titleId={titleId} />
      </div>
      <input type="hidden" name="next" value={next} />
      <button
        type="submit"
        disabled={pending}
        className="min-h-12 rounded-md border border-white/30 px-6 font-medium hover:border-white disabled:cursor-wait disabled:opacity-60"
      >
        {pending ? "들어가는 중…" : "데모 회원으로 둘러보기"}
      </button>
      <p className="text-sm text-mute-200">
        가입 없이 데모 회원(김기어)으로 들어갑니다. 바꾼 내용은 화면 위 “데모 데이터 처음 상태로” 버튼으로 되돌립니다.
      </p>
    </form>
  );
}

/** 회원 가입 폼 */
export function SignupForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(signupAction, null);
  const guardSubmit = useActionFormLock(state, true);
  const ref = useAfterAuth(state);
  const titleId = useId();
  // 동의 오류 문구 id(고정 id를 쓰지 않는다)
  const agreeError = `${useId()}agree-error`;
  return (
    <form action={action} onSubmit={guardSubmit} noValidate className="flex max-w-md flex-col gap-4">
      <div ref={ref}>
        <Feedback state={state} titleId={titleId} />
      </div>
      <input type="hidden" name="next" value={next} />
      {/* 이름(20자까지), 이메일, 비밀번호(8자 이상) 칸 */}
      <TextField id="name" label="이름" autoComplete="name" maxLength={20} required defaultValue={state?.values?.name} error={state?.errors?.name} />
      <TextField
        id="email"
        label="이메일"
        type="email"
        autoComplete="email"
        required
        defaultValue={state?.values?.email}
        error={state?.errors?.email}
      />
      <TextField
        id="password"
        label="비밀번호"
        type="password"
        autoComplete="new-password"
        minLength={8}
        required
        hint="8자 이상으로 입력해 주세요."
        error={state?.errors?.password}
      />
      {/* 개인정보 수집 동의 체크 상자: 오류가 있으면 aria-invalid와 오류 문구 연결로 알린다. */}
      <div className="flex flex-col gap-1.5">
        <label className="inline-flex cursor-pointer items-start gap-3 text-sm">
          <input
            name="agree"
            type="checkbox"
            defaultChecked={state?.values?.agree === "on"}
            className="mt-0.5 size-4 accent-[#ff3131]"
            aria-invalid={state?.errors?.agree ? true : undefined}
            aria-describedby={state?.errors?.agree ? agreeError : undefined}
          />
          <span>
            개인정보(이름, 이메일) 수집에 동의합니다. <span className="text-mute-200">포트폴리오 데모라 데이터는 이 브라우저에만 남습니다.</span>
          </span>
        </label>
        {/* 동의 오류 문구 */}
        {state?.errors?.agree && (
          <p id={agreeError} className="text-sm text-brand">
            {state.errors.agree}
          </p>
        )}
      </div>
      <button type="submit" disabled={pending} className={submitClass}>
        {pending ? "가입 중…" : "가입하기"}
      </button>
    </form>
  );
}

/** 로그아웃 전 저장 실패 안내 */
const SAVE_BEFORE_LOGOUT_FAILED = "장바구니와 견적을 저장하지 못해 로그아웃하지 않았습니다. 연결을 확인하고 다시 눌러 주세요.";

/** 로그아웃 버튼 */
export function LogoutButton() {
  // 안내 문구
  const [message, setMessage] = useState("");
  return (
    <form
      // 제출하면
      action={async () => {
        // 같은 안내가 다시 나와도 읽히도록 비웠다가 채운다
        // 모아 두었던 장바구니·견적 저장을 먼저 보내고, 서버가 받은 뒤에 세션을 지운다.
        // 저장하지 못하면 로그아웃하지 않는다. 이 기기의 값을 지우면 저장하지 못한 변경이 사라지기 때문이다.
        setMessage("");
        if (!(await flushMemberSaves())) {
          setMessage(SAVE_BEFORE_LOGOUT_FAILED);
          return;
        }
        // 로그아웃 서버 액션을 부르고
        const result = await callAction(async () => {
          await logoutAction();
          return { ok: true as const };
        });
        // 실패하면 안내만 보인다.
        if (!result.ok) {
          setMessage(result.message);
          return;
        }
        // 회원 장바구니·견적은 서버에 저장되어 다음 로그인 때 돌아온다. 이 기기에는 남기지 않는다(공용 컴퓨터 등).
        // 세션을 먼저 지운 뒤 비우므로 빈 값이 서버에 저장되지 않는다.
        clearCart();
        forgetBuild();
        notifyMemberChanged();
        // 전체 페이지를 다시 불러와 홈으로 간다.
        hardNavigate("/");
      }}
    >
      <button type="submit" className="min-h-11 rounded-md border border-white/30 px-4 text-sm hover:border-white">
        로그아웃
        {/* 알림 영역은 처음부터 두고 내용만 바꾼다. 비어 있으면 높이가 없다. */}
      </button>
      <p role="status" className="mt-1 text-sm text-brand empty:mt-0">
        {message}
      </p>
    </form>
  );
}
