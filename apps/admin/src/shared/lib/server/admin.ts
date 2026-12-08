// 해시와 시간 일정 비교 함수
import { createHash, timingSafeEqual } from "node:crypto";
// 요청 쿠키를 읽는 Next 함수
import { cookies } from "next/headers";
// 세션 쿠키 이름과 값 검증 함수
import { SESSION_COOKIE, verifySessionValue } from "../session";

/** 세션이 끝났을 때 보여 줄 안내 문구 */
export const NOT_ADMIN_MESSAGE = "로그인 시간이 끝났습니다. 새로 고친 뒤 다시 로그인해 주세요.";

/**
 * 변경 액션의 첫 줄에서 어드민 세션을 확인한다. 로그인 검사를 프록시에만 맡기지 않는다(심층 방어).
 * 서버 액션은 어느 주소로든 직접 보낼 수 있는 공개 요청이기 때문이다.
 */
export async function isAdmin(): Promise<boolean> {
  // 세션 쿠키가 서명이 맞고 만료되지 않았는지 확인한다.
  return verifySessionValue((await cookies()).get(SESSION_COOKIE)?.value);
}

/** 비밀번호를 일정한 시간에 비교한다(길이가 달라도 해시로 맞춰 비교). */
export function samePassword(given: string, expected: string): boolean {
  // 둘 다 SHA-256 해시로 만들어 길이를 같게 하고
  const digest = (value: string) => createHash("sha256").update(value).digest();
  // 시간 차이로 글자가 얼마나 맞았는지 알 수 없게 비교한다.
  return timingSafeEqual(digest(given), digest(expected));
}
