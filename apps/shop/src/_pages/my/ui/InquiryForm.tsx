// 폼 상태를 쓰는 클라이언트 컴포넌트
"use client";

// 상태·효과·고유 id·참조 훅
import { useActionState, useEffect, useId, useRef } from "react";
// 중복 제출 잠금
import { useActionFormLock } from "@/shared/lib";
// 오류 요약, 선택 상자, 입력 칸
import { ErrorSummary, Select, TextAreaField, TextField } from "@/shared/ui";
// 문의 접수 서버 액션
import { createInquiryAction } from "../api/inquiryActions";
// 문의 분류 이름
import { inquiryCategoryLabel } from "../model/inquiryLabels";

/** 1:1 문의 폼 */
export function InquiryForm() {
  // 액션 결과 상태와 진행 중 여부
  const [state, action, pending] = useActionState(createInquiryAction, null);
  // 제출 중 다시 제출하지 못하게 잠근다.
  const guardSubmit = useActionFormLock(state);
  const formRef = useRef<HTMLFormElement>(null);
  // 오류 요약 id와 분류 칸 id(고정 id를 쓰지 않는다)
  const titleId = useId();
  const categoryId = `${useId()}category`;
  // 결과가 오면: 성공하면 폼을 비우고, 실패하면 오류 요약으로 초점을 옮긴다.
  useEffect(() => {
    if (state?.ok) formRef.current?.reset();
    else if (state) formRef.current?.querySelector<HTMLElement>(".error-summary")?.focus();
  }, [state]);

  return (
    // 브라우저 기본 검사 대신 서버 검사 결과를 보여 준다(noValidate).
    <form ref={formRef} action={action} onSubmit={guardSubmit} noValidate className="flex max-w-xl flex-col gap-4">
      {/* 칸별 오류가 있으면 요약을 먼저 보인다. */}
      {state?.errors && <ErrorSummary errors={state.errors} titleId={titleId} />}
      <div className="flex flex-col gap-1.5">
        {/* 분류 레이블(필수 표시 *는 장식이라 숨김) */}
        <label htmlFor={categoryId} className="text-sm">
          문의 유형
          <span className="ml-1 text-brand" aria-hidden="true">
            *
          </span>
        </label>
        {/* 분류 선택 상자: 실패하면 입력했던 값으로 다시 그린다(key로 값을 되살린다). */}
        <Select
          inset="md"
          wrapperClassName="relative flex"
          id={categoryId}
          name="category"
          required
          key={state?.values?.category ?? ""}
          defaultValue={state?.values?.category ?? ""}
          // 오류가 있으면 aria-invalid와 오류 문구 연결(aria-describedby)로 알린다.
          aria-invalid={state?.errors?.category ? true : undefined}
          aria-describedby={state?.errors?.category ? `${categoryId}-error` : undefined}
          className="min-h-11 w-full rounded-md border border-white/20 bg-ink text-cream aria-[invalid=true]:border-brand"
        >
          <option value="" disabled>
            골라 주세요
          </option>
          {/* 분류 이름 표의 모든 분류를 선택지로 만든다. */}
          {Object.entries(inquiryCategoryLabel).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
        {/* 분류 오류 문구 */}
        {state?.errors?.category && (
          <p id={`${categoryId}-error`} className="text-sm text-brand">
            {state.errors.category}
          </p>
        )}
      </div>
      {/* 제목과 내용 입력 칸: 실패 뒤에는 입력했던 값을 채우고 오류를 보인다. */}
      <TextField id="title" label="제목" maxLength={80} required defaultValue={state?.values?.title} error={state?.errors?.title} />
      <TextAreaField id="body" label="문의 내용" maxLength={2000} required defaultValue={state?.values?.body} error={state?.errors?.body} />
      <button
        // 진행 중에는 비활성화한다.
        type="submit"
        disabled={pending}
        className="min-h-12 w-fit rounded-md bg-cream px-6 font-medium text-ink hover:bg-white disabled:cursor-wait disabled:opacity-60"
      >
        {/* 진행 중에는 "접수 중…" */}
        {pending ? "접수 중…" : "문의 접수"}
      </button>
      {/* 성공 안내(role="status")는 항상 두고 내용만 바꾼다. */}
      <p role="status" className="min-h-5 text-sm text-[#3cb371]">
        {state?.ok ? state.message : ""}
      </p>
    </form>
  );
}
