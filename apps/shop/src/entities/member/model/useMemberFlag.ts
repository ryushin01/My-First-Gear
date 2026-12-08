"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { callAction } from "@/shared/lib";
import { notifyMemberChanged } from "./useMember";

/**
 * 로그인한 회원의 켜짐·꺼짐 값(찜, 재입고 알림)을 서버에서 읽어 온다. 회원이나 key(상품)가 바뀌면 다시 읽는다.
 * - 읽기 전·로그인 전에는 null(버튼을 잠가 둔다). 읽지 못하면 false로 두어 눌러서 다시 시도할 수 있게 한다.
 * - 서버가 null을 주면 서버 세션이 끝나 쿠키를 지운 것이다. 화면의 회원 표시를 로그인 전으로 바꾼다.
 */
export function useMemberFlag(member: string | null, key: string, load: () => Promise<boolean | null>) {
  const [value, setValue] = useState<boolean | null>(null);
  const loadLatest = useEffectEvent(load);

  useEffect(() => {
    if (!member) return;
    let alive = true;
    void callAction(
      () => loadLatest(),
      () => false,
    ).then((result) => {
      if (!alive) return;
      if (result === null) notifyMemberChanged();
      setValue(result);
    });
    return () => {
      alive = false;
    };
  }, [member, key]);

  return [value, setValue] as const;
}
