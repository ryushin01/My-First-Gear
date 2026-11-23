export const ADMIN_LINKS = [
  { href: "/", label: "대시보드" },
  { href: "/products", label: "상품 판매 정보" },
  { href: "/orders", label: "주문" },
  { href: "/consults", label: "구매 상담" },
  { href: "/inquiries", label: "문의" },
  { href: "/members", label: "회원" },
] as const;

/** 대시보드(/)는 정확히 같을 때만, 나머지는 하위 주소까지 현재 메뉴로 본다. */
export function isCurrentPath(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}
