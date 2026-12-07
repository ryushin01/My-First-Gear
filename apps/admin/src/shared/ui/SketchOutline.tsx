/** 손으로 두 번 그은 듯한 타원 테두리(버튼 장식). 글자 뒤에 깔린다. */
export function SketchOutline() {
  return (
    // 장식이라 보조기기에서 숨긴다.
    <svg className="sk-outline" viewBox="0 0 152 50" width="152" height="50" fill="none" aria-hidden="true" focusable="false">
      {/* 큰 타원 테두리 */}
      <path
        d="M14 13C34 4 112 2 139 11c12 4 12 16 1 22-20 11-92 13-121 5C3 34 1 23 14 13Z"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
      />
      {/* 아래쪽 보조 선 두 줄 */}
      <path d="M96 40c14 0 30-2 40-6M118 44c7-1 13-3 17-5" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
    </svg>
  );
}
