// 현재 주소를 읽는 클라이언트 컴포넌트
"use client";

// 링크
import Link from "next/link";
// 현재 주소 훅
import { usePathname } from "next/navigation";
// 메뉴 항목과 현재 메뉴 판별 함수
import { ADMIN_LINKS, isCurrentPath } from "../model/links";

/** 세로 메뉴: 지금 화면은 앞에 점을 찍고 굵게, 마우스를 올린 항목도 굵게. */
/** label은 메뉴의 접근성 이름, onNavigate는 눌렀을 때(모바일 메뉴 닫기 등) 부르는 함수 */
export function SideNav({ label, onNavigate }: { label: string; onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    // 이름을 가진 내비게이션 영역
    <nav className="sk-sidenav" aria-label={label}>
      <ul className="sk-sidenav__list">
        {/* 메뉴 항목마다 */}
        {ADMIN_LINKS.map((link) => {
          // 현재 화면인지 판별한다.
          const current = isCurrentPath(pathname, link.href);
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                className={`sk-sidenav__link${current ? " is-current" : ""}`}
                // 현재 화면이면 aria-current="page"로 보조기기에 알린다.
                aria-current={current ? "page" : undefined}
                onClick={onNavigate}
                // SideTone이 색을 바꿀 대상 표시
                data-tone
              >
                {/* 현재 표시 점(장식) */}
                <span className="sk-sidenav__dot" aria-hidden="true" />
                {/* 굵게 해도 폭이 변하지 않게 data-text로 같은 글자를 보이지 않게 깔아 둔다. */}
                <span className="sk-sidenav__text" data-text={link.label}>
                  {link.label}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
