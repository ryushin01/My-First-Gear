import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { logoutAction } from "@/features/auth";
import { ArrowIcon, SketchOutline, StepLine } from "@/shared/ui";
import { MenuDialog } from "./MenuDialog";
import { NextSectionBall } from "./NextSectionBall";
import { SideNav } from "./SideNav";
import { SideTone } from "./SideTone";

type AdminShellProps = {
  title: string;
  /** 제목 위 중괄호 라벨에 쓰는 영어 이름(예: Dashboard) */
  label: string;
  children: ReactNode;
};

export function AdminShell({ title, label, children }: AdminShellProps) {
  return (
    <div className="sk-layout">
      <a href="#main" className="skip-link">
        본문 바로가기
      </a>
      <header className="sk-side">
        <Link className="sk-logo" href="/" data-tone>
          <Image src="/brand/logo.png" alt="My First Gear" width={36} height={36} className="sk-logo__mark" />
          <span className="sk-logo__type" aria-hidden="true">
            <span className="sk-logo__name">MFG</span>
            <StepLine className="sk-logo__line" />
            <span className="sk-logo__sub">Admin</span>
          </span>
        </Link>
        <div className="sk-side__nav">
          <SideNav label="어드민 메뉴" />
        </div>
        <p className="sk-copyright" lang="en" data-tone>
          © My First Gear Admin
        </p>
        <SideTone />
        <div className="sk-side__mobile">
          <MenuDialog />
        </div>
      </header>
      <div className="sk-body">
        <form action={logoutAction} className="sk-logout">
          <button type="submit" className="sk-btn">
            <span className="sk-btn__text">로그아웃</span>
            <ArrowIcon />
            <SketchOutline />
          </button>
        </form>
        <main id="main" tabIndex={-1} className="sk-main">
          <div className="sk-head">
            <p className="sk-label sk-label--braced sk-fade" lang="en">
              {label}
            </p>
            <h1 className="sk-title sk-fade sk-fade--2">{title}</h1>
            <StepLine className="sk-title__line sk-fade sk-fade--2" />
            <p className="sk-title__en sk-fade sk-fade--2" lang="en">
              My First Gear {label}
            </p>
            <div className="sk-fade sk-fade--3">
              <NextSectionBall />
            </div>
          </div>
          <div className="sk-content sk-fade sk-fade--3" tabIndex={-1}>
            {children}
          </div>
        </main>
        <footer className="sk-footer" data-blue-surface>
          <p className="sk-label sk-label--braced sk-label--white" lang="en">
            Notice
          </p>
          <p className="sk-footer__lead">가격·재고·주문은 모두 가상 데이터입니다.</p>
          <p className="sk-footer__text">포트폴리오 데모라 매일 04:00(KST)에 처음 상태로 돌아갑니다.</p>
        </footer>
      </div>
    </div>
  );
}
