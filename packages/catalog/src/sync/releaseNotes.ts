// 자동 생성 파일. packages/catalog/scripts/sync-release-notes.mjs가 CHANGELOG.md에서 만든다. 손으로 고치지 않는다.
import type { ReleaseNote } from "./rss";

export const releaseNotes: ReleaseNote[] = [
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
  {
    version: "1.7.1",
    date: "2026-11-23",
    summary:
      "수정: 어드민 로고(머리글, 로그인 화면)가 운영에서 /_next/image로 요청되어 Vercel 무료 이미지 최적화 한도(402)에 걸려 깨져 보이던 문제. 로고만 최적화를 건너뛰고(unoptimized) 작은 원본 파일(/brand/logo.png)을 그대로 보냅니다. 공용 BrandLogo로 모았고 src가 /_next/image가 아님을 단위 테스트로 검사합니다.",
  },
  {
    version: "1.7.0",
    date: "2026-11-23",
    summary:
      "어드민 화면을 사용자가 고른 레퍼런스 사이트의 구도·색·글꼴·모션으로 다시 꾸몄습니다. 기능과 데이터는 그대로입니다. 레퍼런스의 로고·사진·문구·그림 파일은 가져오지 않고 우리 로고와 직접 그린 SVG를 썼습니다. 바탕: 흰색 위에 화면에 고정된 점 격자(2px 점, 18px 간격, rgb(0 90 142 / 20%)), 글자·선·면은 파랑 한 가지(#005a8e), 글꼴은 Lexend(영문)와 Noto Sans KR(한글) 왼쪽 고정 세로 메뉴: 로고와 계단 밑줄, 지금 화면 앞에 점을 찍고 …",
  },
  {
    version: "1.6.2",
    date: "2026-11-22",
    summary:
      "쿠거 CONQUER 상품 그림을 제품 사진의 좌표 그대로 다시 그림(사진과 같은 500×500 좌표계). 왼쪽 끝이 하늘로 솟은 검은 알루미늄 날개(회색 윗면, 가운데 삼각 구멍 두 개, 날개 아래 틈으로 보이는 위 팬의 빨간 빛), 왼쪽 끝이 뾰족하고 왼쪽·아래쪽이 뿌연 투명 강화유리와 귀퉁이 나사, 유리 안 검은 메인보드 트레이(비스듬한 큰 CPU 구멍·삼각 구멍·대각선 긴 구멍·물결 받침의 확장 슬롯), 왼쪽 아래가 계단처럼 잘린 큰 주황 판과 각진 구멍 세 개, 은색 모서리와 삼각 격자가…",
  },
  {
    version: "1.6.1",
    date: "2026-11-22",
    summary:
      "쿠거 CONQUER(2017년 첫 모델) 케이스를 쇼핑몰이 직접 올린 상품으로 더함(p-case-005, cougar-conquer, 38만 9천 원). 리뷰에 실린 공식 사양(255 × 580 × 685mm, ATX·M-ATX·ITX, 그래픽카드 350mm, 쿨러 190mm, 파워 220mm, 위 360mm·앞 240mm 라디에이터, 확장 슬롯 7개, 양쪽 5mm 강화유리)과 PC 견적 호환성 값, 영어 이름 COUGAR CONQUER를 넣음 상품 그림: 안텍 토크처럼 왼쪽 강화유리 쪽 옆모습…",
  },
];
