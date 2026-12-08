/** 계단처럼 세 번 올라가는 밑줄(로고·제목 아래 장식). */
export function StepLine({ className }: { className?: string }) {
  return (
    // 장식이라 보조기기에서 숨긴다.
    <svg className={className} viewBox="0 0 164 12" width="164" height="12" fill="none" aria-hidden="true" focusable="false">
      {/* 오른쪽으로 갈수록 세 단계 올라가는 선 */}
      <path d="M0 10.5H52V7.5H92V3H164" stroke="currentColor" strokeWidth="3" />
    </svg>
  );
}
