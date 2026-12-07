// 클라이언트 컴포넌트
"use client";

// 고유 id 훅과 속성 타입
import { useId, type InputHTMLAttributes, type MouseEvent, type ReactNode, type TextareaHTMLAttributes } from "react";

/**
 * 칸 공통 속성
 * 폼 필드 이름. 화면에 쓰는 id는 useId로 따로 만든다.
 */
type BaseProps = {
  // 레이블, 도움말, 오류, 필수 여부
  id: string;
  label: string;
  hint?: ReactNode;
  error?: string;
  required?: boolean;
};

/** 입력 칸 공통 모양(오류일 때 테두리가 붉어진다). */
const inputClass =
  "min-h-11 w-full rounded-md border border-white/20 bg-black/30 px-3 text-cream placeholder:text-mute-200/70 aria-[invalid=true]:border-brand";
/**
 * Cache Components는 이전 화면을 숨긴 채 DOM에 남긴다.
 * 고정 id를 쓰면 숨은 화면의 입력과 겹쳐 레이블이 엉뚱한 칸에 연결되므로 useId로 고유 id를 만든다.
 */

function useFieldIds(name: string, hint?: ReactNode, error?: string) {
  // 칸 이름 앞에 고유 값을 붙여 입력·도움말·오류 id를 만든다.
  const base = `${useId()}${name}`;
  const hintId = `${base}-hint`;
  const errorId = `${base}-error`;
  // 도움말·오류가 있으면 입력 칸 설명(aria-describedby)으로 잇는다.
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(" ") || undefined;
  return { inputId: base, hintId, errorId, describedBy };
}

/** 칸 바깥 틀: 레이블, 입력, 도움말, 오류 문구 */
function FieldShell({
  inputId,
  hintId,
  errorId,
  label,
  hint,
  error,
  required,
  children,
}: Omit<BaseProps, "id"> & { inputId: string; hintId: string; errorId: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      {/* 레이블: 필수면 *(장식이라 숨김), 아니면 "(선택)" */}
      <label htmlFor={inputId} className="text-sm">
        {label}
        {required ? (
          <span className="ml-1 text-brand" aria-hidden="true">
            *
          </span>
        ) : (
          <span className="ml-1 text-xs text-mute-200">(선택)</span>
        )}
      </label>
      {/* 입력 칸이 들어가는 자리 */}
      {children}
      {/* 도움말 */}
      {hint && (
        <p id={hintId} className="text-xs text-mute-200">
          {hint}
        </p>
      )}
      {/* 오류 문구 */}
      {error && (
        <p id={errorId} className="text-sm text-brand">
          {error}
        </p>
      )}
    </div>
  );
}
/** 레이블, 도움말, 오류 메시지를 입력 상자와 연결한 필드 (KWCAG 7.3.1, 7.3.2) */

export function TextField({ id, label, hint, error, required, ...props }: BaseProps & InputHTMLAttributes<HTMLInputElement>) {
  // 고유 id와 설명 연결을 만든다.
  const ids = useFieldIds(id, hint, error);
  return (
    <FieldShell {...ids} label={label} hint={hint} error={error} required={required}>
      <input
        // name은 이름 그대로, id는 고유 값
        id={ids.inputId}
        name={id}
        // 필수 표시와 보조기기용 필수 표시
        required={required}
        aria-required={required || undefined}
        // 오류가 있으면 aria-invalid
        aria-invalid={error ? true : undefined}
        // 도움말·오류를 설명으로 연결
        aria-describedby={ids.describedBy}
        className={inputClass}
        // 호출하는 쪽이 준 나머지 속성(maxLength 등)을 넘긴다.
        {...props}
      />
    </FieldShell>
  );
}

/** 여러 줄 입력 칸(구조는 TextField와 같다). */
export function TextAreaField({ id, label, hint, error, required, ...props }: BaseProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const ids = useFieldIds(id, hint, error);
  return (
    <FieldShell {...ids} label={label} hint={hint} error={error} required={required}>
      <textarea
        id={ids.inputId}
        name={id}
        required={required}
        aria-required={required || undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={ids.describedBy}
        className={`${inputClass} min-h-28 py-2`}
        {...props}
      />
    </FieldShell>
  );
}
/** 오류 요약 링크: 같은 폼 안에서 이름이 같은 칸으로 초점을 옮긴다. */

function focusField(event: MouseEvent<HTMLAnchorElement>, name: string) {
  // 링크가 속한 폼 안에서
  const form = event.currentTarget.closest("form");
  // 이름이 같은 칸을 찾아
  const field = form?.querySelector<HTMLElement>(`[name="${CSS.escape(name)}"]`);
  // 없으면 기본 동작(주소 이동)에 맡기고
  if (!field) return;
  // 있으면 기본 동작을 막고
  event.preventDefault();
  // 그 칸으로 초점을 옮긴다.
  field.focus();
}
/** 제출 실패 시 초점을 받는 오류 요약 */

export function ErrorSummary({ errors, titleId }: { errors: Record<string, string>; titleId: string }) {
  // 오류가 없으면 그리지 않는다.
  const entries = Object.entries(errors);
  if (entries.length === 0) return null;
  return (
    // 알림(alert) 역할이고 코드로 초점을 줄 수 있다.
    <div role="alert" tabIndex={-1} aria-labelledby={titleId} className="error-summary rounded-md border border-brand/60 p-4">
      <p id={titleId} className="font-medium text-brand">
        {/* 건수를 알린다. */}
        입력 내용을 확인해 주세요. ({entries.length}건)
      </p>
      <ul className="mt-2 list-disc pl-5 text-sm">
        {/* 오류마다 해당 칸으로 가는 링크 */}
        {entries.map(([field, message]) => (
          <li key={field}>
            <a href={`#${field}`} onClick={(event) => focusField(event, field)} className="underline">
              {message}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
