// 브라우저에서 서버 액션을 부르는 클라이언트 모듈
"use client";

// 상태·효과 훅(effect event는 항상 최신 함수를 부른다)
import { useEffect, useEffectEvent, useState } from "react";
// 서버 액션을 안전하게 부르는 함수
import { callAction } from "@/shared/lib";
// 회원 표시 갱신 알림
import { notifyMemberChanged } from "./useMember";

/**
 * 로그인한 회원의 켜짐·꺼짐 값(찜, 재입고 알림)을 서버에서 읽어 온다. 회원이나 key(상품)가 바뀌면 다시 읽는다.
 * - 읽기 전·로그인 전에는 null(버튼을 잠가 둔다). 읽지 못하면 false로 두어 눌러서 다시 시도할 수 있게 한다.
 * - 서버가 null을 주면 서버 세션이 끝나 쿠키를 지운 것이다. 화면의 회원 표시를 로그인 전으로 바꾼다.
 */
export function useMemberFlag(member: string | null, key: string, load: () => Promise<boolean | null>) {
  // 현재 값(null은 아직 모름)
  const [value, setValue] = useState<boolean | null>(null);
  // 읽는 함수를 항상 최신으로 부르되 효과의 의존성에는 넣지 않는다.
  const loadLatest = useEffectEvent(load);

  useEffect(() => {
    // 로그인하지 않았으면 읽지 않는다.
    if (!member) return;
    // 화면에서 사라진 뒤 늦게 온 응답은 버리려는 표시
    let alive = true;
    // 서버 액션이 실패하면 false로 둔다.
    void callAction(
      () => loadLatest(),
      () => false,
    ).then((result) => {
      // 이미 사라졌으면 아무것도 하지 않는다.
      if (!alive) return;
      // null이면 세션이 끝난 것이니 회원 표시를 갱신한다.
      if (result === null) notifyMemberChanged();
      // 읽은 값을 상태로 둔다.
      setValue(result);
    });
    return () => {
      // 정리: 이후 도착하는 응답을 버린다.
      alive = false;
    };
  }, [member, key]);

  // 값과 값을 바꾸는 함수(버튼이 누르자마자 바꿀 때 쓴다)를 돌려준다.
  return [value, setValue] as const;
}
