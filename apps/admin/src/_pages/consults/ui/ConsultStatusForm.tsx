// 서버 액션 상태를 쓰는 클라이언트 컴포넌트
"use client";

// 폼 액션 상태 훅
import { useActionState } from "react";
// 중복 제출 잠금
import { useActionFormLock } from "@/shared/lib";
// 결과 안내와 제출 버튼
import { ActionMessage, SubmitButton } from "@/shared/ui";
// 상담 상태를 바꾸는 서버 액션
import { updateConsultStatusAction } from "../api/actions";
// 상태 값의 화면 이름 표
import { consultStatusLabel } from "../model/labels";

/** 상담 한 건의 상태를 바꾸는 폼. 목록의 행마다 하나씩 그린다. */
export function ConsultStatusForm({ id, status, name }: { id: number; status: keyof typeof consultStatusLabel; name: string }) {
  // 액션 결과를 상태로 받는다(처음에는 null).
  const [state, action] = useActionState(updateConsultStatusAction, null);
  // 제출 중 다시 제출하지 못하게 잠근다.
  const guardSubmit = useActionFormLock(state);
  // 고정 id를 쓰지 않으려고 상담 번호로 선택 상자 id를 만든다.
  const selectId = `consult-${id}`;
  return (
    <form action={action} onSubmit={guardSubmit}>
      {/* 어느 상담인지 숨겨 보낸다. */}
      <input type="hidden" name="id" value={id} />
      <div className="field has-addons mb-0">
        <div className="control">
          {/* 선택 상자의 레이블은 화면에는 숨기고 보조기기에만 읽힌다(이름을 넣어 행을 구분). */}
          <label className="is-sr-only" htmlFor={selectId}>
            {name} 상담 상태
          </label>
          <div className="select is-small">
            {/* 현재 상태가 처음 선택된 값이다. */}
            <select id={selectId} name="status" defaultValue={status}>
              {/* 상태 이름 표의 모든 상태를 선택지로 만든다. */}
              {Object.entries(consultStatusLabel).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="control">
          <SubmitButton className="is-small is-link">
            {/* 버튼 글자는 "변경"이지만 보조기기에는 누구의 상담인지 덧붙여 읽힌다. */}
            변경<span className="is-sr-only">: {name}</span>
          </SubmitButton>
        </div>
      </div>
      {/* 결과 안내(role=status) */}
      <ActionMessage state={state} />
    </form>
  );
}
