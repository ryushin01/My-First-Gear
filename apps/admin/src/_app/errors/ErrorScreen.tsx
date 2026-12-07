// 화면 오류 경계의 화면. 어드민 틀 안에 안내와 "다시 시도" 버튼을 보인다.
// 오류 경계는 클라이언트 컴포넌트여야 한다.
"use client";

// 대시보드로 가는 링크
import Link from "next/link";
// 오류를 로그로 남기는 효과
import { useEffect } from "react";
// 어드민 공통 틀
import { AdminShell } from "@/widgets/admin-shell";
/** 화면을 그리다 난 오류의 경계(error.tsx). 서버 로그와 맞춰 볼 수 있게 오류 식별자(digest)를 보여 준다. */

export function ErrorScreen({ error, retry }: { error: unknown; retry: () => void }) {
  // 오류를 콘솔에 남긴다.
  useEffect(() => {
    console.error(error);
  }, [error]);
  // Next가 서버 오류에 붙이는 digest 문자열만 꺼낸다(타입 단언 없이 검사).
  const digest = error instanceof Error && "digest" in error && typeof error.digest === "string" ? error.digest : "";

  return (
    // 제목과 영문 라벨을 가진 어드민 틀 안에 그린다.
    <AdminShell title="화면을 그리지 못했습니다" label="Error">
      <p className="mb-4">잠시 연결이 끊겼거나 문제가 생겼습니다. 다시 시도하거나 대시보드로 돌아가 주세요.</p>
      {/* 식별자가 있을 때만 보인다. */}
      {digest && <p className="mb-4 is-size-7 has-text-grey-dark">오류 식별자: {digest}</p>}
      <div className="buttons">
        {/* 다시 시도: Next가 준 retry로 화면을 다시 그린다. */}
        <button type="button" className="button is-link" onClick={() => retry()}>
          다시 시도
        </button>
        {/* 대시보드로 돌아가는 링크 */}
        <Link href="/" className="button">
          대시보드로
        </Link>
      </div>
    </AdminShell>
  );
}
