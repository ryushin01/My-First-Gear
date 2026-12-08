// 브라우저에서 서버 액션을 부르는 클라이언트 모듈
"use client";

// 서버 액션을 안전하게 부르는 함수
import { callAction } from "@/shared/lib";
// 재입고 수를 읽는 서버 액션
import { getRestockedCountAction } from "../api/actions";
// 재입고 수 상태 함수
import { applyRestockedCount, nextRestockRequest } from "./restockNotice";

/** 알림을 마치거나 바꾼 뒤 서버에서 수를 다시 받는다. 받지 못하면(연결 끊김) 그대로 두고 다음 불러오기 때 맞춘다. */
export async function refreshRestockedCount() {
  // 요청 순번을 하나 받아 둔다(늦게 온 옛 응답이 새 값을 덮지 못하게).
  const request = nextRestockRequest();
  // 서버에서 수를 읽는다. 실패하면 null
  const next = await callAction(getRestockedCountAction, () => null);
  // 숫자를 받았을 때만 반영한다.
  if (typeof next === "number") applyRestockedCount(request, next);
}
