// 회원 이름을 읽는 클라이언트 컴포넌트
"use client";

// 링크
import Link from "next/link";
// 회원 이름 훅
import { useMemberName } from "@/entities/member";
// 재입고 배지와 재입고 수 훅
import { RestockedBadge, useRestockedCount } from "@/features/restock-alert";

/** 헤더의 계정 링크: 로그인했으면 마이페이지, 아니면 로그인으로 간다. */
export function AccountLink() {
  // 로그인한 회원 이름(없으면 비회원)
  const name = useMemberName();
  // 다시 들어온 재입고 상품 수
  // 다시 들어온 재입고 알림 상품이 있으면 마이페이지의 재입고 목록으로 바로 보낸다.
  const restocked = useRestockedCount();
  const href = name ? (restocked > 0 ? "/my#my-restock" : "/my") : "/login";
  // 버튼 높이를 32px 이상으로 둔다.
  return (
    <Link href={href} className="inline-flex min-h-8 items-center hover:text-cream">
      {name ? (
        <>
          {/* "My"와 함께 보조기기에는 "페이지 (이름님)"까지 읽힌다. */}
          My<span className="sr-only">페이지 ({name}님)</span>
          {/* 재입고 알림 수 배지 */}
          <RestockedBadge />
        </>
      ) : (
        // 비회원이면 "로그인"
        "로그인"
      )}
    </Link>
  );
}
