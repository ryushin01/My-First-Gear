// 자동 생성 파일. packages/catalog/scripts/sync-release-notes.mjs가 CHANGELOG.md에서 만든다. 손으로 고치지 않는다.
import type { ReleaseNote } from "./rss";

export const releaseNotes: ReleaseNote[] = [
  {
    version: "1.10.4",
    date: "2026-12-05",
    summary:
      "모바일 어드민 머리글 한 가지를 고칩니다. 데스크톱 화면과 다른 기능은 그대로입니다. 수정: 좁은 화면(767.9px 이하)에서 어드민 머리글이 position: sticky인데 top: 0 바로 뒤의 inset: auto가 이를 덮어써 위 간격이 auto가 되었고, 그래서 스크롤하면 머리글이 화면 위에 붙지 않고 함께 올라가 사라졌습니다. 위 간격만 0으로 두는 inset: 0 auto auto로 고쳐 머리글(Menu 버튼 포함)이 스크롤해도 화면 위에 붙습니다. 고치기 전에 실패하던 E2E(…",
  },
  {
    version: "1.10.3",
    date: "2026-12-05",
    summary:
      "개발 도구와 문서만 바뀝니다. 화면과 기능은 그대로입니다(어드민 CSS의 형식 정리는 아래 참고). 추가: 커밋 전 검사 — husky + lint-staged(lint-staged.config.mjs). 바뀐 파일에 Prettier, TS·JS 파일에는 소속 앱의 ESLint(--fix, 경고 0), CSS에는 Stylelint(--fix)를 돌립니다. prepare로 설치하며 CI·.git이 없는 곳에서도 실패하지 않습니다 추가: Stylelint(stylelint-config-standar…",
  },
  {
    version: "1.10.2",
    date: "2026-12-05",
    summary:
      "개발·빌드 도구가 끌어오던 하위 의존성의 보안 취약점을 고쳤습니다. 화면과 기능은 그대로입니다. 수정: pnpm-workspace.yaml에 overrides를 더해 하위 의존성을 고쳐진 버전으로 올렸습니다 — cross-spawn 7.0.6 → 7.1.2(GHSA-ghv9-86vm-4v8m·GHSA-m6qr-m48x-3xhh), minimatch 10.2.6 → 11.0.8(GHSA-g3hv-75wg-m249·GHSA-c859-jr93-m5j4), glob 14.0.4 → 14.0.7(GHSA…",
  },
  {
    version: "1.10.1",
    date: "2026-12-04",
    summary:
      "쓰이지 않는 코드를 지웠습니다. 화면과 기능은 그대로입니다(렌더 결과 변화 없음). 제거: packages/gear-art/src/models/devices.tsx의 tklKeyboard 함수(72줄). 피닉스 키보드가 phoenix-tkl 모델로 교체된 뒤 어디서도 부르지 않았습니다",
  },
  {
    version: "1.10.0",
    date: "2026-11-28",
    summary:
      "상품 그림 5종을 실제 제품 사진을 보고 실사에 가깝게 새로 그리고, 상품 그림을 여러 구도로 볼 수 있는 기능을 더했습니다(첫 적용: 피닉스 키보드 후면). 다른 상품의 그림은 그대로입니다(모델 키 137개의 렌더 SVG 해시를 이전 main과 비교해 확인). 추가: 그림 5종을 새로 그림 — 삼성 오디세이 OLED G9(19 KB), 허먼밀러 뉴 에어론(31 KB), 소니 NW-WM1ZM2(19 KB), Astell&Kern AK120(22 KB), 피닉스 키보드 텐키리스(앞면 17.5 KB…",
  },
  {
    version: "1.9.2",
    date: "2026-11-27",
    summary:
      "검사를 한 명령으로 모으고, 커버리지·시각 회귀·예산 검사를 더하고, CI를 나눠 시간을 줄였습니다. 화면과 기능은 그대로입니다. 유료 도구는 쓰지 않습니다. 추가: pnpm check(scripts/check.mjs) — 형식·린트·타입·단위 테스트(static) → 빌드(build) → E2E(e2e [shop|admin] [--shard=1/2]) → 번들 크기·Lighthouse(budget). CI도 단계마다 같은 명령을 부릅니다 추가: Vitest 커버리지(v8, @vitest/cov…",
  },
  {
    version: "1.9.1",
    date: "2026-11-27",
    summary:
      "포트폴리오가 API·DB·외부 서비스 없이도, .env 없이도, 인터넷이 끊겨도 비거나 깨지지 않게 했습니다. 수정: 쇼핑몰·어드민 빌드가 Google Fonts(next/font/google)에서 글꼴을 받아 인터넷이 없으면 실패하던 문제. 같은 글꼴 파일을 Fontsource 패키지(@fontsource/ 5.3)로 설치해 라틴 글꼴은 next/font/local, 한글 글꼴은 글자 묶음 조각 CSS로 넣고 대체 글꼴 지표는 이전 값 그대로 둡니다. 글꼴과 굵기, 화면 모양은 같습니다 수정:…",
  },
  {
    version: "1.9.0",
    date: "2026-11-27",
    summary:
      "쇼핑몰 회원 로그인을 직접 만든 세션에서 Auth.js v5(next-auth 5.0.0-beta.32)의 Credentials 공급자와 Drizzle 어댑터(@auth/drizzle-adapter 1.11.3)로 옮겼습니다. 기존 회원은 다시 가입하지 않고 같은 비밀번호로 로그인합니다. 변경: 로그인·가입·로그아웃이 Auth.js signIn·signOut(서버 액션)을 거칩니다. 비밀번호(scrypt 해시) 확인과 로그인 시도 제한(같은 이메일+IP 10분 5번, 한 IP 10분 30번)은 …",
  },
  {
    version: "1.8.1",
    date: "2026-11-27",
    summary:
      "변경: 어드민 서버가 쇼핑몰 /api/revalidate로 캐시 갱신을 요청할 때 Fetch API 대신 SuperAgent(superagent 10.4.2)를 씁니다(apps/admin/src/shared/api/shop.ts). 서버 액션에서만 부르는 코드라 Node 런타임에서만 돕니다. 보내는 내용(POST, x-revalidate-secret·content-type 헤더, JSON 본문)과 실패 처리(설정이 없으면 건너뛰고, 4xx·5xx 응답은 그대로 넘어가며, 연결 실패만 오류로 남기…",
  },
  {
    version: "1.8.0",
    date: "2026-11-23",
    summary:
      "추가: 쇼핑몰 RSS 피드 /feed.xml(RSS 2.0, application/rss+xml). 출시일이 있는 상품을 최신 출시순 20건과 CHANGELOG.md의 최신 업데이트 10건을 합쳐 30건까지 싣고, 항목마다 제목·절대 주소·guid·발행일(RFC 822)·설명을 담습니다. V에서 가져와 출시일을 모르는 상품은 뺍니다. 요청 값을 읽지 않아 빌드할 때 정적으로 만들며, 파일 시스템을 읽지 않도록 업데이트 소식은 CHANGELOG.md에서 미리 만든 packages/catalog/s…",
  },
];
