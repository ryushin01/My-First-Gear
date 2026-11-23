"use client";

import { useId, useRef } from "react";
import { SideNav } from "./SideNav";

/**
 * 좁은 화면의 "Menu" 버튼과 파란 서랍 메뉴.
 * 네이티브 <dialog>의 showModal()이 초점을 안에 가두고, Escape로 닫히며, 닫히면 "Menu" 버튼으로 초점을 돌려준다.
 */
export function MenuDialog() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const close = () => dialogRef.current?.close();
  return (
    <>
      <button type="button" className="sk-menu-toggle" aria-haspopup="dialog" onClick={() => dialogRef.current?.showModal()}>
        <span lang="en">Menu</span>
        <span className="sk-menu-toggle__bars" aria-hidden="true">
          <span />
          <span />
        </span>
      </button>
      <dialog ref={dialogRef} className="sk-drawer" aria-labelledby={titleId}>
        <div className="sk-drawer__top">
          <h2 id={titleId} className="sk-label sk-label--braced sk-drawer__title">
            <span lang="en">Menu</span>
          </h2>
          <button type="button" className="sk-menu-toggle" onClick={close}>
            <span lang="en">Close</span>
            <span className="sk-menu-toggle__x" aria-hidden="true" />
          </button>
        </div>
        <SideNav label="어드민 메뉴" onNavigate={close} />
        <p className="sk-copyright" lang="en">
          © My First Gear Admin
        </p>
      </dialog>
    </>
  );
}
