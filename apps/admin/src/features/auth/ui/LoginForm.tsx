// 서버 액션 상태를 쓰는 클라이언트 컴포넌트
"use client";

// 폼 액션 상태 훅
import { useActionState } from "react";
// 중복 제출 잠금
import { useActionFormLock } from "@/shared/lib";
// 결과 안내와 제출 버튼
import { ActionMessage, SubmitButton } from "@/shared/ui";
// 로그인 서버 액션
import { demoLoginAction, loginAction } from "../api/actions";

/** 로그인 폼. 비밀번호 폼과, 데모 비밀번호를 쓰는 동안에만 보이는 둘러보기 버튼으로 이루어진다. */
export function LoginForm({ next, hint }: { next: string; hint: string | null }) {
  return (
    <>
      <PasswordForm next={next} hint={hint} />
      {/* 안내(hint)가 있을 때만 둘러보기 버튼을 보인다. */}
      {hint && <DemoLoginButton next={next} />}
    </>
  );
}
/** 데모 비밀번호를 쓰는 동안 비밀번호를 입력하지 않고 바로 들어가는 버튼 */

function DemoLoginButton({ next }: { next: string }) {
  // 액션 결과를 상태로 받는다.
  const [state, action] = useActionState(demoLoginAction, null);
  // 제출 뒤에도 다시 누를 수 없게 잠근다(성공하면 화면이 이동한다).
  const guardSubmit = useActionFormLock(state, true);
  return (
    <form action={action} onSubmit={guardSubmit} className="box">
      {/* 로그인 뒤 갈 곳을 숨겨 보낸다. */}
      <input type="hidden" name="next" value={next} />
      <SubmitButton className="is-light is-fullwidth">데모로 둘러보기</SubmitButton>
      <p className="help">비밀번호 없이 데모 관리자로 들어갑니다. 데이터는 매일 새벽 처음 상태로 돌아갑니다.</p>
      <ActionMessage state={state} />
    </form>
  );
}

/** 비밀번호 입력 폼 */
function PasswordForm({ next, hint }: { next: string; hint: string | null }) {
  const [state, action] = useActionState(loginAction, null);
  const guardSubmit = useActionFormLock(state, true);
  return (
    <form action={action} onSubmit={guardSubmit} className="box">
      <input type="hidden" name="next" value={next} />
      <div className="field">
        {/* 입력칸 레이블(placeholder로 대체하지 않는다) */}
        <label className="label" htmlFor="password">
          비밀번호
        </label>
        <div className="control">
          <input
            id="password"
            name="password"
            type="password"
            // 실패하면 빨간 테두리로 표시하고
            className={`input ${state && !state.ok ? "is-danger" : ""}`}
            // 브라우저가 저장된 비밀번호를 채울 수 있게 한다.
            autoComplete="current-password"
            required
            // 보조기기에는 aria-invalid로 알린다.
            aria-invalid={state && !state.ok ? true : undefined}
            // 안내가 있으면 입력칸 설명으로 연결한다.
            aria-describedby={hint ? "password-hint" : undefined}
          />
        </div>
        {/* 데모 비밀번호 안내 */}
        {hint && (
          <p id="password-hint" className="help">
            포트폴리오 데모 비밀번호: <code>{hint}</code>
          </p>
        )}
        {/* 결과 안내(role=status) */}
        <ActionMessage state={state} />
      </div>
      <SubmitButton className="is-dark is-fullwidth">로그인</SubmitButton>
    </form>
  );
}
