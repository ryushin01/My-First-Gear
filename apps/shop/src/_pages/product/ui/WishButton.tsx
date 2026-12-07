// 클라이언트 컴포넌트
"use client";

// 링크
import Link from "next/link";
// 현재 주소 훅
import { usePathname } from "next/navigation";
// 상태·전환 훅
import { useState, useTransition } from "react";
// 회원 이름과 켜짐·꺼짐 값 훅
import { useMemberFlag, useMemberName } from "@/entities/member";
// 서버 액션 호출 도우미와 중복 제출 잠금
import { callAction, useSubmitLock } from "@/shared/lib";
// 찜 읽기·바꾸기 서버 액션
import { getWishAction, toggleWishAction } from "../api/wishActions";

/** 찜 버튼. 상태는 aria-pressed로 알린다. */
export function WishButton({ productId, productName }: { productId: string; productName: string }) {
  // 로그인한 회원 이름
  const name = useMemberName();
  // 로그인 뒤 돌아올 현재 주소
  const pathname = usePathname();
  // 찜 여부(null은 아직 모름)
  const [wished, setWished] = useMemberFlag(name, productId, () => getWishAction(productId));
  // 안내 문구
  const [message, setMessage] = useState("");
  // 서버 요청이 진행 중인지
  const [pending, startTransition] = useTransition();
  // 중복 제출 잠금
  const lock = useSubmitLock();

  // 로그인하지 않았으면 로그인 링크를 보인다(로그인 뒤 이 화면으로 돌아온다).
  if (!name) {
    return (
      <Link href={`/login?next=${encodeURIComponent(pathname)}`} className="inline-flex min-h-11 items-center text-sm text-mute-100 underline">
        로그인하고 찜하기
      </Link>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        // 눌림 상태를 보조기기에 알린다.
        aria-pressed={wished === true}
        // 진행 중이거나 아직 모르면 비활성화한다.
        disabled={pending || wished === null}
        onClick={() => {
          // 이미 잠겨 있으면(연타) 무시한다.
          if (!lock.tryLock()) return;
          startTransition(async () => {
            // 서버에서 찜을 바꾸고
            const result = await callAction(() => toggleWishAction(productId));
            // 잠금을 푼다.
            lock.release();
            // 성공하면 바뀐 값과 안내를 보이고
            // 성공하면 찜 상태를 바꾸고, 실패하면 서버가 준 안내를 보인다.
            if (result.ok) {
              setWished(Boolean(result.wished));
              setMessage(result.wished ? `${productName}을(를) 찜했습니다.` : "찜을 해제했습니다.");
            } else setMessage(result.message ?? "");
          });
        }}
        className="min-h-11 rounded-md border border-white/30 px-4 text-sm hover:border-white aria-pressed:border-brand aria-pressed:text-brand disabled:opacity-60"
      >
        {/* 하트는 장식이라 숨긴다. */}
        <span aria-hidden="true">{wished ? "♥ " : "♡ "}</span>찜하기
      </button>
      {/* 안내 영역(role="status")은 항상 두고 내용만 바꾼다. */}
      <p role="status" className="text-sm text-mute-100">
        {message}
      </p>
    </div>
  );
}
