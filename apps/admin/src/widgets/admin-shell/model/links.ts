// 어드민 사이드 메뉴의 항목과 현재 메뉴 판별
/** 메뉴 항목(주소와 이름). 순서가 화면 순서다. */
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
  // /는 모든 주소의 앞부분이라 따로 정확히 비교한다.
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}
