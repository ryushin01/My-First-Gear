// 어드민 접근 제어(Next 프록시). *.dynamic.ts라서 서버 빌드에만 쓰이고 정적 데모에서는 빠진다(로그인은 브라우저가 확인).
// 요청·응답 타입과 통과·이동 응답
import { NextResponse, type NextRequest } from "next/server";
// 세션 쿠키 이름과 서명 확인 함수
import { SESSION_COOKIE, verifySessionValue } from "./src/shared/lib/session";

/** 로그인하지 않았으면 로그인 화면으로 보낸다. */
export async function proxy(request: NextRequest) {
  // 쿠키의 세션 값이 올바른지 본다.
  const ok = await verifySessionValue(request.cookies.get(SESSION_COOKIE)?.value);
  // 올바르면 그대로 통과
  if (ok) return NextResponse.next();
  // 아니면 로그인 화면으로 보내되
  const login = new URL("/login", request.url);
  // 원래 가려던 경로를 next로 붙여 로그인 뒤 돌아오게 한다.
  login.searchParams.set("next", request.nextUrl.pathname);
  return NextResponse.redirect(login);
}

/**
 * 로그인 화면, Next 내부 파일, 정적 파일(탭 아이콘, public/brand의 로고), 서비스 워커(sw.js, 리다이렉트되면 등록되지 않음),
 * 데모 DB 상태(api/demo-status)는 검사하지 않는다.
 * 로고는 next/image 최적화가 쿠키 없이 가져가므로, 여기서 막으면 로그인해도 로고가 깨진다.
 */
export const config = {
  // 위 목록을 뺀 모든 주소에 프록시를 적용한다.
  matcher: ["/((?!login|sw\\.js|api/demo-status|_next/|favicon\\.ico|icon\\.png|apple-icon\\.png|brand/).*)"],
};
