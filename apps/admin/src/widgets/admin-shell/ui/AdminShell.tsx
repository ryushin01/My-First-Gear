// 링크
import Link from "next/link";
// 자식 타입
import type { ReactNode } from "react";
// 로그아웃 폼
import { LogoutForm } from "@/features/auth";
// 아이콘·로고·장식
import { ArrowIcon, BrandLogo, SketchOutline, StepLine } from "@/shared/ui";
// 좁은 화면의 메뉴 서랍
import { MenuDialog } from "./MenuDialog";
// 제목 아래 다음 구역으로 내려가는 공
import { NextSectionBall } from "./NextSectionBall";
// 왼쪽 세로 메뉴
import { SideNav } from "./SideNav";
// 파란 면 위에서 색을 바꾸는 효과
import { SideTone } from "./SideTone";

/** 틀 속성: 화면 제목, 영어 라벨, 본문 */
type AdminShellProps = {
  // 제목 위 중괄호 라벨에 쓰는 영어 이름(예: Dashboard)
  title: string;
  label: string;
  children: ReactNode;
};

/** 어드민 공통 틀: 왼쪽 메뉴, 위쪽 제목, 본문, 아래 안내. 모든 어드민 화면이 이 틀 안에 그려진다. */
export function AdminShell({ title, label, children }: AdminShellProps) {
  return (
    <div className="sk-layout">
      {/* 본문 바로가기 링크(키보드 사용자가 메뉴를 건너뛴다). */}
      <a href="#main" className="skip-link">
        본문 바로가기
      </a>
      {/* 왼쪽 고정 영역: 로고, 메뉴, 저작권 표시 */}
      <header className="sk-side">
        {/* 로고는 대시보드로 가는 링크다. */}
        <Link className="sk-logo" href="/" data-tone>
          <BrandLogo alt="My First Gear" size={36} className="sk-logo__mark" />
          {/* 글자 로고는 이미지 이름과 겹쳐 읽히지 않게 숨긴다. */}
          <span className="sk-logo__type" aria-hidden="true">
            <span className="sk-logo__name">MFG</span>
            <StepLine className="sk-logo__line" />
            <span className="sk-logo__sub">Admin</span>
          </span>
        </Link>
        {/* 넓은 화면의 세로 메뉴 */}
        <div className="sk-side__nav">
          <SideNav label="어드민 메뉴" />
        </div>
        {/* 저작권 표시 */}
        <p className="sk-copyright" lang="en" data-tone>
          © My First Gear Admin
        </p>
        {/* 파란 면 위에 걸친 항목의 색을 바꾸는 효과(화면에는 아무것도 그리지 않는다) */}
        <SideTone />
        {/* 좁은 화면에서는 메뉴 버튼과 서랍으로 바뀐다. */}
        <div className="sk-side__mobile">
          <MenuDialog />
        </div>
      </header>
      {/* 오른쪽 본문 영역 */}
      <div className="sk-body">
        {/* 로그아웃 버튼 */}
        <LogoutForm>
          <button type="submit" className="sk-btn">
            <span className="sk-btn__text">로그아웃</span>
            <ArrowIcon />
            <SketchOutline />
          </button>
        </LogoutForm>
        {/* 본문. 바로가기 링크가 가리키는 곳이라 초점을 받을 수 있게 tabIndex를 둔다. */}
        <main id="main" tabIndex={-1} className="sk-main">
          {/* 제목 머리말: 영어 라벨, 제목, 계단 밑줄, 영어 부제 */}
          <div className="sk-head">
            <p className="sk-label sk-label--braced sk-fade" lang="en">
              {label}
            </p>
            <h1 className="sk-title sk-fade sk-fade--2">{title}</h1>
            <StepLine className="sk-title__line sk-fade sk-fade--2" />
            <p className="sk-title__en sk-fade sk-fade--2" lang="en">
              My First Gear {label}
            </p>
            {/* 아래 구역으로 내려가는 공 */}
            <div className="sk-fade sk-fade--3">
              <NextSectionBall />
            </div>
          </div>
          {/* 화면 내용이 들어가는 자리 */}
          <div className="sk-content sk-fade sk-fade--3" tabIndex={-1}>
            {children}
          </div>
        </main>
        {/* 아래 안내: 가격·재고·주문은 가상 데이터이고 버튼으로 처음 상태로 되돌린다. */}
        <footer className="sk-footer" data-blue-surface>
          <p className="sk-label sk-label--braced sk-label--white" lang="en">
            Notice
          </p>
          <p className="sk-footer__lead">가격·재고·주문은 모두 가상 데이터입니다.</p>
          <p className="sk-footer__text">바꾼 내용은 화면 위 “데모 데이터 처음 상태로” 버튼으로 되돌립니다.</p>
        </footer>
      </div>
    </div>
  );
}
