/**
 * values: 실패했을 때 입력값을 되돌려 준다. (React 폼 액션은 제출 뒤 폼을 원래 값으로 되돌리므로 다시 채운다)
 * 서버 액션 결과: 성공 여부, 안내 문구, 되돌릴 입력값. 아직 제출 전이면 null
 */
export type ActionState = { ok: boolean; message: string; values?: Record<string, string> } | null;

/** 서버 액션 결과 안내. 화면 읽기 프로그램이 읽도록 role=status를 쓴다. */
export function ActionMessage({ state }: { state: ActionState }) {
  return (
    // 성공이면 초록, 실패면 빨강으로 보이고 결과가 없으면 색이 없다.
    <p role="status" className={`help ${state ? (state.ok ? "is-success" : "is-danger") : ""}`}>
      {/* 결과가 없으면 빈 문구(영역은 남겨 두어야 바뀐 내용이 읽힌다) */}
      {state?.message ?? ""}
    </p>
  );
}
