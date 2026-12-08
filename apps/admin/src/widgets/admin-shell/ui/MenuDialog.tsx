// 열고 닫는 동작이 있는 클라이언트 컴포넌트
"use client";

// 고유 id와 대화 상자 참조
import { useId, useRef } from "react";
// 같은 세로 메뉴를 서랍 안에서도 쓴다.
import { SideNav } from "./SideNav";

/**
 * 좁은 화면의 "Menu" 버튼과 파란 서랍 메뉴.
 * 네이티브 <dialog>의 showModal()이 초점을 안에 가두고, Escape로 닫히며, 닫히면 "Menu" 버튼으로 초점을 돌려준다.
 */
export function MenuDialog() {
  // 대화 상자 요소
  const dialogRef = useRef<HTMLDialogElement>(null);
  // 제목 id(고정 id를 쓰지 않는다)
  const titleId = useId();
  // 대화 상자를 닫는다.
  const close = () => dialogRef.current?.close();
  return (
    <>
      {/* 메뉴 버튼: 누르면 모달 대화 상자로 연다. */}
      <button type="button" className="sk-menu-toggle" aria-haspopup="dialog" onClick={() => dialogRef.current?.showModal()}>
        <span lang="en">Menu</span>
        <span className="sk-menu-toggle__bars" aria-hidden="true">
          <span />
          <span />
        </span>
      </button>
      {/* 서랍 본체. 제목과 연결해 보조기기에 이름을 알린다. */}
      <dialog ref={dialogRef} className="sk-drawer" aria-labelledby={titleId}>
        <div className="sk-drawer__top">
          <h2 id={titleId} className="sk-label sk-label--braced sk-drawer__title">
            <span lang="en">Menu</span>
          </h2>
          {/* 닫기 버튼 */}
          <button type="button" className="sk-menu-toggle" onClick={close}>
            <span lang="en">Close</span>
            <span className="sk-menu-toggle__x" aria-hidden="true" />
          </button>
        </div>
        {/* 메뉴 항목을 누르면 서랍도 닫는다. */}
        <SideNav label="어드민 메뉴" onNavigate={close} />
        <p className="sk-copyright" lang="en">
          © My First Gear Admin
        </p>
      </dialog>
    </>
  );
}
