"use client";

import { useActionState } from "react";
import { useActionFormLock } from "@/shared/lib";
import { ActionMessage, SubmitButton } from "@/shared/ui";
import { demoLoginAction, loginAction } from "../api/actions";

export function LoginForm({ next, hint }: { next: string; hint: string | null }) {
  return (
    <>
      <PasswordForm next={next} hint={hint} />
      {hint && <DemoLoginButton next={next} />}
    </>
  );
}

/** 데모 비밀번호를 쓰는 동안 비밀번호를 입력하지 않고 바로 들어가는 버튼 */
function DemoLoginButton({ next }: { next: string }) {
  const [state, action] = useActionState(demoLoginAction, null);
  const guardSubmit = useActionFormLock(state, true);
  return (
    <form action={action} onSubmit={guardSubmit} className="box">
      <input type="hidden" name="next" value={next} />
      <SubmitButton className="is-light is-fullwidth">데모로 둘러보기</SubmitButton>
      <p className="help">비밀번호 없이 데모 관리자로 들어갑니다. 데이터는 매일 새벽 처음 상태로 돌아갑니다.</p>
      <ActionMessage state={state} />
    </form>
  );
}

function PasswordForm({ next, hint }: { next: string; hint: string | null }) {
  const [state, action] = useActionState(loginAction, null);
  const guardSubmit = useActionFormLock(state, true);
  return (
    <form action={action} onSubmit={guardSubmit} className="box">
      <input type="hidden" name="next" value={next} />
      <div className="field">
        <label className="label" htmlFor="password">
          비밀번호
        </label>
        <div className="control">
          <input
            id="password"
            name="password"
            type="password"
            className={`input ${state && !state.ok ? "is-danger" : ""}`}
            autoComplete="current-password"
            required
            aria-invalid={state && !state.ok ? true : undefined}
            aria-describedby={hint ? "password-hint" : undefined}
          />
        </div>
        {hint && (
          <p id="password-hint" className="help">
            포트폴리오 데모 비밀번호: <code>{hint}</code>
          </p>
        )}
        <ActionMessage state={state} />
      </div>
      <SubmitButton className="is-dark is-fullwidth">로그인</SubmitButton>
    </form>
  );
}
