// 폼 상태를 쓰는 클라이언트 컴포넌트
"use client";

// 상태·참조·고유 id 훅과 폼 이벤트 타입
import { useId, useRef, useState, type FormEvent } from "react";
// 가격 표시 형식과 상품 타입
import { formatPrice, type Product } from "@mfg/catalog";
// 상담 신청 서버 액션
import { createConsultAction } from "@/entities/order";
// 서버 액션 호출 도우미, 휴대폰 형식, 중복 제출 잠금, 입력 검사
import { callAction, PHONE_PATTERN, useSubmitLock, validate } from "@/shared/lib";
// 오류 요약과 입력 칸
import { ErrorSummary, TextAreaField, TextField } from "@/shared/ui";

/** 검사 규칙: 이름은 필수, 휴대폰은 필수이며 형식이 맞아야 한다. */
const rules = {
  name: { required: "이름을 입력해 주세요." },
  phone: {
    required: "연락받을 휴대폰 번호를 입력해 주세요.",
    pattern: [PHONE_PATTERN, "휴대폰 번호를 010-1234-5678 형식으로 입력해 주세요."] as [RegExp, string],
  },
};
/** 고가 상품 구매 상담 신청 (모의 접수) */

export function ConsultForm({ product }: { product?: Product }) {
  // 칸별 오류
  const [errors, setErrors] = useState<Record<string, string>>({});
  // 진행 상태: 대기, 보내는 중, 완료
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  // 서버가 돌려준 오류 문구
  const [serverError, setServerError] = useState("");
  // 중복 제출 잠금
  const lock = useSubmitLock();
  // 오류 요약을 찾아 초점을 줄 때 쓰는 영역 참조
  const wrapRef = useRef<HTMLDivElement>(null);
  // 오류 요약 id(고정 id를 쓰지 않는다)
  const titleId = useId();

  // 폼을 제출하면
  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // 이미 잠겨 있으면(연타) 무시한다.
    if (!lock.tryLock()) return;
    // 폼 값을 객체로 읽어
    const data = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
    // 규칙으로 검사한다.
    const found = validate(data, rules);
    setErrors(found);
    // 오류가 있으면 잠금을 풀고 오류 요약으로 초점을 옮긴다.
    if (Object.keys(found).length > 0) {
      lock.release();
      requestAnimationFrame(() => wrapRef.current?.querySelector<HTMLElement>(".error-summary")?.focus());
      return;
    }
    // 보내는 중으로 바꾸고
    setState("sending");
    setServerError("");
    // 서버에 상담을 신청한다(상품이 있으면 상품 slug도 보낸다).
    const result = await callAction(() =>
      createConsultAction({
        productSlug: product?.slug ?? null,
        name: data.name ?? "",
        phone: data.phone ?? "",
        preferredDate: data.date ?? "",
        message: data.message ?? "",
      }),
    );
    // 서버가 거절하면 잠금을 풀고 오류 문구를 보인다.
    if (!result.ok) {
      lock.release();
      setServerError(result.message);
      setState("idle");
      return;
    }
    // 성공하면 완료
    setState("done");
  }

  // 완료 화면: 접수 안내(데모라 실제 연락은 가지 않는다는 말 포함, role="status")
  if (state === "done") {
    return (
      <div role="status" className="flex flex-col gap-2 py-10">
        <p className="font-display text-4xl">상담 신청을 받았습니다.</p>
        <p className="text-mute-100">영업일 기준 하루 안에 연락드립니다. (포트폴리오 데모라 실제 연락은 가지 않습니다.)</p>
      </div>
    );
  }

  return (
    // 브라우저 기본 검사 대신 직접 검사한 결과를 보여 준다(noValidate).
    <form noValidate onSubmit={onSubmit} className="flex max-w-xl flex-col gap-4">
      <div ref={wrapRef}>
        {/*
          오류 요약과 서버 오류 영역
          알림 영역은 처음부터 두고 문구만 바꾼다. 비어 있으면 높이가 없다.
        */}
        <ErrorSummary errors={errors} titleId={titleId} />
        <p role="alert" className={serverError ? "rounded-md border border-brand/60 p-4 text-brand" : undefined}>
          {serverError}
        </p>
      </div>
      {/* 상담 상품이 있으면 이름과 가격을 보인다. */}
      {product && (
        <p className="rounded-md border border-white/10 p-3 text-sm">
          상담 상품: <strong>{product.name}</strong> · <span className="font-mono">{formatPrice(product.price)}</span>
        </p>
      )}
      {/* 이름, 휴대폰, 방문 희망일, 문의 내용 입력 칸 */}
      <TextField id="name" label="이름" autoComplete="name" required error={errors.name} />
      <TextField id="phone" label="휴대폰 번호" type="tel" autoComplete="tel" placeholder="010-1234-5678" required error={errors.phone} />
      <TextField id="date" label="방문 희망일" type="date" />
      <TextAreaField id="message" label="문의 내용" maxLength={500} hint="옵션, 색상, 시승 희망 여부 등을 적어 주세요." />
      <button
        type="submit"
        disabled={state === "sending"}
        className="min-h-12 rounded-md bg-cream px-6 font-medium text-ink hover:bg-white disabled:cursor-wait disabled:opacity-60"
      >
        {state === "sending" ? "보내는 중…" : "상담 신청"}
      </button>
    </form>
  );
}
