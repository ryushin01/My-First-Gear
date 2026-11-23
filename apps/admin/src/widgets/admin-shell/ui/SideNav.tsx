"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ADMIN_LINKS, isCurrentPath } from "../model/links";

/** 세로 메뉴: 지금 화면은 앞에 점을 찍고 굵게, 마우스를 올린 항목도 굵게. */
export function SideNav({ label, onNavigate }: { label: string; onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav className="sk-sidenav" aria-label={label}>
      <ul className="sk-sidenav__list">
        {ADMIN_LINKS.map((link) => {
          const current = isCurrentPath(pathname, link.href);
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                className={`sk-sidenav__link${current ? " is-current" : ""}`}
                aria-current={current ? "page" : undefined}
                onClick={onNavigate}
                data-tone
              >
                <span className="sk-sidenav__dot" aria-hidden="true" />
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
