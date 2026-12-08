// 링크
import Link from "next/link";
// 자식 타입
import type { ReactNode } from "react";
// 장바구니 수량 표시
import { CartCount } from "@/entities/cart";
// 회원 동기화(보이지 않는 컴포넌트)
import { MemberSync } from "./MemberSync";
// 계정 링크(로그인 또는 마이페이지)
import { AccountLink } from "./AccountLink";
// 흑백 토글
import { BwToggle } from "./BwToggle";
// 효과 토글
import { FxToggle } from "./FxToggle";
// 현재 시각
import { LocalClock } from "./LocalClock";
// 본문 바로가기와 본문 영역
import { ScreenShell } from "./ScreenShell";
// 타임코드
import { Timecode } from "./Timecode";
// 로고
import { Wordmark } from "./Wordmark";

/** 머리글 메뉴 항목(주소와 이름) */
const NAV = [
  { href: "/gear", label: "Gear" },
  { href: "/search", label: "검색" },
  { href: "/build", label: "PC 견적" },
  { href: "/assembly", label: "조립 서비스" },
  { href: "/cart", label: "장바구니" },
];

/** 화면 틀 속성 */
type CrtScreenProps = {
  // 본문
  // 하단 상태 표시줄의 SOURCE 값. 지금 보고 있는 상품이나 카테고리
  children: ReactNode;
  // 오류 화면용: 브라우저 저장값·회원 상태를 읽는 부분(장바구니 수량, 로그인 링크, 회원 동기화)을 빼고 그린다.
  // 그 부분이 오류의 원인이어도 오류 화면은 다시 죽지 않는다.
  source?: ReactNode;
  bare?: boolean;
};

/** HUD 화면 틀. 헤더, 본문, 하단 상태 표시줄로 이루어진다. */
export function CrtScreen({ children, source = "MY FIRST GEAR", bare = false }: CrtScreenProps) {
  return (
    // CRT 화면 전체 틀
    <div className="crt-screen">
      {/* 오류 화면이 아니면 회원 상태를 서버와 맞춘다. */}
      {!bare && <MemberSync />}
      {/* 본문 바로가기와 본문 영역 안에 머리글·바닥글을 끼운다. */}
      <ScreenShell
        header={
          // 위쪽 고정 머리글: 왼쪽(SYS, Home, 타임코드), 가운데 로고, 오른쪽 메뉴
          <header className="crt-chrome-top sticky top-0 z-40 grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-3 px-5 pt-5 pb-3 md:grid-cols-[1fr_auto_1fr] md:px-16 md:pt-8 md:pb-4">
            <div className="flex items-center gap-3 font-mono text-xs uppercase text-label md:gap-6">
              <span aria-hidden="true" className="hud-tag">
                SYS
              </span>
              {/* Home 링크(최소 높이 32px) */}
              <Link href="/" className="inline-flex min-h-8 items-center hover:text-cream">
                Home
              </Link>
              {/* 타임코드는 좁은 화면에서는 숨긴다. */}
              <span className="hidden md:inline">
                <Timecode />
              </span>
            </div>
            {/* 로고는 홈 링크이며, 이미지에 이름이 없어 링크에 이름을 붙인다. */}
            <Link href="/" aria-label="My First Gear 홈" className="col-span-2 justify-self-center md:order-none md:col-span-1 -order-1">
              <Wordmark />
            </Link>
            {/* 주요 메뉴 */}
            <nav aria-label="주요 메뉴" className="justify-self-end">
              <ul className="flex flex-wrap justify-end gap-x-4 gap-y-1 font-mono md:gap-x-6 text-xs uppercase text-label">
                {/* 메뉴 항목마다 링크 하나 */}
                {NAV.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="inline-flex min-h-8 min-w-8 items-center justify-center border border-transparent px-1.5 hover:border-cream hover:bg-cream hover:text-ink"
                    >
                      {item.label}
                      {/* 장바구니 링크에는 담긴 수량을 붙인다(오류 화면에서는 뺀다). */}
                      {!bare && item.href === "/cart" && <CartCount />}
                    </Link>
                  </li>
                ))}
                {/* 오류 화면이 아니면 계정 링크도 둔다. */}
                {!bare && (
                  <li>
                    <AccountLink />
                  </li>
                )}
              </ul>
            </nav>
          </header>
        }
        // 아래쪽 고정 바닥글: 시각, 토글 두 개, SOURCE, 안내
        footer={
          <footer className="crt-chrome-bottom sticky bottom-0 z-40 px-5 pb-5 pt-3 md:px-16 md:pb-8">
            <div className="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2 font-mono text-xs uppercase text-label md:grid-cols-4 md:gap-4">
              {/* 현재 시각 */}
              <LocalClock />
              <span className="flex flex-wrap justify-end gap-x-4 gap-y-2 md:justify-start">
                {/* 흑백·효과 토글 */}
                <BwToggle />
                <FxToggle />
              </span>
              {/*
                지금 보는 곳(상품이나 분류)
                좁은 화면에서는 상태 표시줄이 본문을 덜 가리게 상자 없이 한 줄로
              */}
              <p className="hidden md:block">Source: {source}</p>
              <p className="col-span-2 flex flex-wrap gap-x-3 leading-5 md:col-span-1 md:justify-self-end md:border md:border-cream/60 md:px-2 md:py-1">
                <span className="hidden md:inline">Property of: MFG</span>
                {/* 포트폴리오 데모라 실제로 판매하지 않는다는 안내 */}
                <span className="normal-case">포트폴리오 데모, 실제로 판매하지 않습니다</span>
              </p>
            </div>
          </footer>
        }
      >
        {/* 화면 내용 */}
        {children}
      </ScreenShell>
    </div>
  );
}
