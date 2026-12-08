// 폼 상태를 쓰는 클라이언트 컴포넌트
"use client";

// 링크
import Link from "next/link";
// 현재 주소 훅
import { usePathname } from "next/navigation";
// 상태·효과·고유 id·참조 훅
import { useActionState, useEffect, useId, useRef } from "react";
// 회원 이름 훅
import { useMemberName } from "@/entities/member";
// 중복 제출 잠금
import { useActionFormLock } from "@/shared/lib";
// 후기·질문 서버 액션과 결과 상태 타입
import { createQuestionAction, createReviewAction, type CommunityState } from "../api/communityActions";

/** 로그인하지 않았을 때 보이는 안내(로그인하면 후기·질문을 남길 수 있다). */
function LoginNotice({ what }: { what: string }) {
  const pathname = usePathname();
  return (
    <p className="text-sm text-mute-200">
      {/* 로그인 뒤 이 화면으로 돌아오게 현재 주소를 붙인다. */}
      <Link href={`/login?next=${encodeURIComponent(pathname)}`} className="text-cream underline">
        로그인
      </Link>
      하면 {what} 남길 수 있습니다.
    </p>
  );
}

/** 결과 안내(role="status"): 성공이면 초록, 실패면 빨강 */
function Status({ state }: { state: CommunityState }) {
  return (
    <p role="status" className={`min-h-5 text-sm ${state?.ok ? "text-[#3cb371]" : "text-brand"}`}>
      {state?.message ?? ""}
    </p>
  );
}

/** 입력 칸·버튼 공통 모양 */
const textareaClass = "min-h-24 w-full rounded-md border border-white/20 bg-black/30 px-3 py-2 text-cream aria-[invalid=true]:border-brand";
const buttonClass = "min-h-11 w-fit rounded-md border border-white/30 px-4 text-sm hover:border-white disabled:opacity-60";

/** 후기 작성 폼 */
export function ReviewForm({ productId }: { productId: string }) {
  // 로그인한 회원 이름
  const name = useMemberName();
  // 액션 결과 상태와 진행 중 여부
  const [state, action, pending] = useActionState(createReviewAction, null);
  // 제출 중 다시 제출하지 못하게 잠근다.
  const guardSubmit = useActionFormLock(state);
  // 성공하면 폼을 비우려고 폼 참조를 둔다.
  const formRef = useRef<HTMLFormElement>(null);
  // 칸 id(고정 id를 쓰지 않는다)
  const id = useId();
  // 성공하면 폼을 비운다.
  useEffect(() => {
    if (state?.ok) formRef.current?.reset();
  }, [state]);
  // 로그인하지 않았으면 안내만 보인다.
  if (!name) return <LoginNotice what="후기를" />;

  return (
    <form ref={formRef} action={action} onSubmit={guardSubmit} className="flex flex-col gap-3">
      {/* 어느 상품인지 숨겨 보낸다. */}
      <input type="hidden" name="productId" value={productId} />
      {/* 별점 묶음: 별점이 문제일 때 aria-invalid로 알린다. */}
      <fieldset aria-invalid={state?.field === "rating" || undefined}>
        <legend className="mb-1 text-sm">별점</legend>
        <div className="flex flex-wrap gap-3">
          {/* 5점부터 1점까지 라디오 선택지. 실패 뒤에는 고른 값을 되살린다. */}
          {[5, 4, 3, 2, 1].map((n) => (
            <label key={n} className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 text-sm">
              <input type="radio" name="rating" value={n} defaultChecked={state?.values?.rating === String(n)} className="size-4 accent-[#ff3131]" />
              {n}점
            </label>
          ))}
        </div>
      </fieldset>
      {/* 후기 내용 입력칸(1000자까지): 내용이 문제일 때 aria-invalid로 알린다. */}
      <label htmlFor={`${id}-body`} className="text-sm">
        후기 내용
      </label>
      <textarea
        id={`${id}-body`}
        name="body"
        defaultValue={state?.values?.body}
        maxLength={1000}
        className={textareaClass}
        aria-invalid={state?.field === "body" || undefined}
      />
      {/* 진행 중에는 비활성화한다. */}
      <button type="submit" disabled={pending} className={buttonClass}>
        {pending ? "등록 중…" : "후기 등록"}
      </button>
      {/* 결과 안내 */}
      <Status state={state} />
    </form>
  );
}

/** 질문 작성 폼(후기 폼과 같은 방식) */
export function QuestionForm({ productId }: { productId: string }) {
  const name = useMemberName();
  const [state, action, pending] = useActionState(createQuestionAction, null);
  const guardSubmit = useActionFormLock(state);
  const formRef = useRef<HTMLFormElement>(null);
  const id = useId();
  useEffect(() => {
    if (state?.ok) formRef.current?.reset();
  }, [state]);
  if (!name) return <LoginNotice what="질문을" />;

  return (
    <form ref={formRef} action={action} onSubmit={guardSubmit} className="flex flex-col gap-3">
      <input type="hidden" name="productId" value={productId} />
      <label htmlFor={`${id}-q`} className="text-sm">
        상품 질문
      </label>
      <textarea
        id={`${id}-q`}
        name="body"
        defaultValue={state?.values?.body}
        maxLength={1000}
        className={textareaClass}
        aria-invalid={state?.field === "body" || undefined}
      />
      <button type="submit" disabled={pending} className={buttonClass}>
        {pending ? "등록 중…" : "질문 등록"}
      </button>
      <Status state={state} />
    </form>
  );
}
