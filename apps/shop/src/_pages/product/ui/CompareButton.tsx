// 클릭 상태를 쓰는 클라이언트 컴포넌트
"use client";

// 링크
import Link from "next/link";
// 안내 문구 상태를 위한 훅
import { useState } from "react";
// 비교 목록 최대 개수, 담기·빼기 함수, 목록 훅
import { COMPARE_MAX, toggleCompare, useCompareList } from "@/entities/product";
/** 비교 목록에 담기 (상태는 aria-pressed로 알린다) */

export function CompareButton({ slug, name }: { slug: string; name: string }) {
  // 지금 비교 목록(상품 slug 목록)
  const list = useCompareList();
  // 이 상품이 담겨 있는지
  const on = list.includes(slug);
  // 안내 문구
  const [message, setMessage] = useState("");
  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        // 눌림 상태를 보조기기에 알린다.
        aria-pressed={on}
        onClick={() => {
          // 담기·빼기에 성공하면 결과를 안내한다.
          if (toggleCompare(slug)) setMessage(on ? "비교 목록에서 뺐습니다." : `${name}을(를) 비교 목록에 담았습니다.`);
          // 최대 개수를 넘어 담지 못하면 그 안내를 한다.
          else setMessage(`비교는 ${COMPARE_MAX}개까지 할 수 있습니다. 비교 화면에서 하나를 빼 주세요.`);
        }}
        className="min-h-11 rounded-md border border-white/30 px-4 text-sm hover:border-white aria-pressed:border-cream aria-pressed:bg-cream aria-pressed:text-ink"
      >
        비교 담기
      </button>
      {/* 목록에 하나라도 있으면 비교 화면 링크와 개수를 보인다. */}
      {list.length > 0 && (
        <Link href="/compare" className="inline-flex min-h-11 items-center text-sm underline">
          비교하기 ({list.length})
        </Link>
      )}
      {/* 안내 영역(role="status")은 항상 두고 내용만 바꾼다. */}
      <p role="status" className="w-full text-sm text-mute-100">
        {message}
      </p>
    </div>
  );
}
