// 서버 액션 상태를 쓰는 클라이언트 컴포넌트
"use client";

// 폼 액션 상태 훅
import { useActionState } from "react";
// 중복 제출 잠금
import { useActionFormLock } from "@/shared/lib";
// 결과 안내와 제출 버튼
import { ActionMessage, SubmitButton, type ActionState } from "@/shared/ui";
// 문의·질문 답변 서버 액션
import { answerInquiryAction, answerQuestionAction } from "../api/actions";

/** kind(문의/질문)에 따라 다른 액션을 쓰는 답변 폼의 속성. defaultValue는 이미 단 답변 */
type AnswerFormProps = { kind: "inquiry" | "question"; id: number; label: string; defaultValue?: string | null };

/** 답변 폼. 문의와 질문이 같은 모양이라 하나로 쓴다. */
export function AnswerForm({ kind, id, label, defaultValue }: AnswerFormProps) {
  // kind에 맞는 서버 액션을 연결하고 결과 상태를 받는다.
  const [state, action] = useActionState<ActionState, FormData>(kind === "inquiry" ? answerInquiryAction : answerQuestionAction, null);
  // 제출 중 다시 제출하지 못하게 잠그고, 결과가 오면 푼다.
  const guardSubmit = useActionFormLock(state);
  // 고정 id를 쓰지 않으려고 종류와 번호로 칸 id를 만든다(화면이 겹쳐 남아도 id가 겹치지 않게).
  const fieldId = `${kind}-${id}-answer`;
  return (
    <form action={action} onSubmit={guardSubmit}>
      {/* 어느 문의·질문인지 숨겨 보낸다. */}
      <input type="hidden" name="id" value={id} />
      <div className="field">
        {/* 입력칸 레이블 */}
        <label className="label is-small" htmlFor={fieldId}>
          {label}
        </label>
        <div className="control">
          {/* 답변 입력칸: 2000자까지, 필수 */}
          <textarea
            id={fieldId}
            name="answer"
            className="textarea is-small"
            rows={2}
            maxLength={2000}
            // 실패했으면 입력했던 값을, 아니면 기존 답변을 채운다.
            defaultValue={state?.values?.answer ?? defaultValue ?? ""}
            required
          />
        </div>
        {/* 결과 안내(role=status) */}
        <ActionMessage state={state} />
      </div>
      {/* 이미 답변이 있으면 "답변 고치기", 없으면 "답변 등록" */}
      <SubmitButton className="is-small is-link">{defaultValue ? "답변 고치기" : "답변 등록"}</SubmitButton>
    </form>
  );
}
