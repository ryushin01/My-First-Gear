// 클라이언트 컴포넌트
"use client";

// 효과·고유 id·참조 훅
import { useEffect, useId, useRef, type ReactNode } from "react";

/** 대화상자 속성: 열림 여부, 제목, 닫기, 내용 */
type PickerDialogProps = {
  // 대화상자 제목. 예) "CPU 고르기"
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
};
/**
 * 상품 고르기 대화상자의 틀. 네이티브 dialog를 써서 초점 가두기와 Esc 닫기를 브라우저에 맡긴다.
 * 닫힌 뒤에도 그려 두어야 브라우저가 열기 전 버튼으로 초점을 돌려준다.
 */

export function PickerDialog({ open, title, onClose, children }: PickerDialogProps) {
  // dialog 요소
  const ref = useRef<HTMLDialogElement>(null);
  // 제목 id(고정 id를 쓰지 않는다)
  const titleId = useId();

  // 열림 여부가 바뀔 때마다
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    // 열려야 하는데 닫혀 있으면 모달로 열고
    if (open && !dialog.open) dialog.showModal();
    // 닫혀야 하는데 열려 있으면 닫는다.
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      // 제목과 연결해 이름을 알린다.
      aria-labelledby={titleId}
      // Esc 등으로 닫히면 부모에게 알린다.
      onClose={onClose}
      // 가운데 놓고 화면 크기에 맞춘다.
      className="m-auto w-[min(720px,calc(100vw-32px))] max-h-[min(80dvh,760px)] rounded-xl border border-white/15 bg-ink p-0 text-cream backdrop:bg-black/70"
    >
      <div className="flex max-h-[inherit] flex-col">
        {/* 제목 줄과 닫기 버튼 */}
        <div className="flex items-center justify-between gap-4 border-b border-white/10 p-5">
          <h2 id={titleId} className="font-display text-3xl">
            {title}
          </h2>
          <button type="button" onClick={onClose} className="min-h-11 min-w-11 font-mono text-xs uppercase text-label hover:text-cream">
            닫기
          </button>
        </div>
        {/* 후보 목록 등 내용 */}
        {children}
      </div>
    </dialog>
  );
}
