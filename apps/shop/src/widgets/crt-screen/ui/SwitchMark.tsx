/** 토글 버튼 안의 ON/OFF 표시. 켜진 쪽을 흰 바탕으로 뒤집는다. 상태는 버튼의 aria-pressed가 알리므로 장식으로 숨긴다. */
export function SwitchMark({ on }: { on: boolean }) {
  // 칸 하나의 모양: 켜진 칸이면 흰 바탕·어두운 글자
  // switch-on: 고대비(강제 색) 모드에서 바탕색이 지워져도 켜진 칸을 테두리로 알린다(globals.css)
  const cell = (active: boolean) => (active ? "switch-on bg-cream px-1.5 text-ink" : "px-1.5");
  return (
    // 장식이라 보조기기에서 숨긴다.
    <span aria-hidden="true" className="inline-flex border border-current p-px leading-5">
      {/* ON 칸: on이 true일 때 켜진 모양 */}
      <span className={cell(on)}>ON</span>
      {/* OFF 칸: on이 false일 때 켜진 모양 */}
      <span className={cell(!on)}>OFF</span>
    </span>
  );
}
