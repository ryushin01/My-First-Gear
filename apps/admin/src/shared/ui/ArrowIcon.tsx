/** 오른쪽 화살표(가는 선). */
export function ArrowIcon() {
  return (
    // 보조기기가 읽지 않게 숨기고(aria-hidden), 초점도 받지 않는다.
    <svg className="sk-arrow" viewBox="0 0 13 8" width="13" height="8" fill="none" aria-hidden="true" focusable="false">
      {/* 선 두 개: 가로선과 화살촉 */}
      <path d="M0 4h12M8.8.5 12.3 4 8.8 7.5" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}
