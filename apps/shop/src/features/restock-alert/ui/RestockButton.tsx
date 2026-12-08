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
// 재입고 알림 읽기·바꾸기 서버 액션
import { getRestockAction, toggleRestockAction } from "../api/actions";
// 재입고 수 다시 받기
import { refreshRestockedCount } from "../model/refreshRestocked";

/** 품절 상품의 재입고 알림 신청. 토글 버튼이라 상태는 aria-pressed로 알리고, 버튼 이름은 그대로 둔다. */
export function RestockButton({ productId }: { productId: string }) {
  // 로그인한 회원 이름
  const name = useMemberName();
  // 로그인 뒤 돌아올 현재 주소
  const pathname = usePathname();
  // 신청 여부(null은 아직 모름)
  const [on, setOn] = useMemberFlag(name, productId, () => getRestockAction(productId));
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
        로그인하고 재입고 알림 신청
      </Link>
    );
  }
  return (
    <div className="flex flex-col gap-1">
      <button
        type="button"
        // 눌림 상태를 보조기기에 알린다.
        aria-pressed={on === true}
        // 진행 중이거나 아직 모르면 비활성화한다.
        disabled={pending || on === null}
        onClick={() => {
          // 이미 잠겨 있으면(연타) 무시한다.
          if (!lock.tryLock()) return;
          startTransition(async () => {
            // 서버에서 신청 상태를 반대로 바꾸고
            const result = await callAction(() => toggleRestockAction(productId, !on));
            // 잠금을 푼다.
            lock.release();
            // 성공하면 바뀐 값을 반영하고
            if (result.ok) {
              setOn(Boolean(result.on));
              // 이미 들어온 상품의 알림을 바꾸면 머리글 수도 바뀐다
              void refreshRestockedCount();
            }
            // 안내 문구를 보인다.
            setMessage(result.message);
          });
        }}
        className="min-h-12 rounded-md border border-cream px-6 font-medium hover:bg-cream hover:text-ink aria-pressed:bg-cream aria-pressed:text-ink disabled:opacity-60"
        // 상태는 aria-pressed로 알리므로 이름은 바꾸지 않는다. 눈으로는 채운 배경과 ✓로 구분한다.
      >
        <span aria-hidden="true">{on ? "✓ " : ""}</span>재입고 알림 신청
      </button>
      {/* 안내 영역(role="status")은 항상 두고 내용만 바꾼다. */}
      <p role="status" className="min-h-5 text-sm text-mute-100">
        {message}
      </p>
    </div>
  );
}
