// 자동 생성 파일. packages/catalog/scripts/sync-release-notes.mjs가 CHANGELOG.md에서 만든다. 손으로 고치지 않는다.
import type { ReleaseNote } from "./rss";

export const releaseNotes: ReleaseNote[] = [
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
  {
    version: "1.6.0",
    date: "2026-11-21",
    summary:
      ".env와 인터넷 없이 내려받은 그대로 쇼핑몰과 어드민을 띄울 수 있게 했습니다. 루트 pnpm dev·pnpm start: DB 연결 문자열이 없으면 로컬 Postgres(PGlite) 하나를 띄워 시드 상품·데모 회원으로 쇼핑몰(3000)과 어드민(3001)을 함께 띄움(packages/db/scripts/local-stack.mjs). 두 앱이 같은 DB와 캐시 갱신 값을 써서 어드민에서 바꾼 가격·노출이 쇼핑몰에 바로 보임. 연결 문자열이 있으면 그 DB를 씀. 예전 turbo run d…",
  },
  {
    version: "1.5.0",
    date: "2026-11-20",
    summary:
      "1.1.0에서 더한 고가 상품 44개에 실사풍 그림을 그렸습니다. 그동안은 종류별 선 그림이었습니다. PC 부품 26개: i9-12900K(계단형 히트스프레더), 스레드리퍼 PRO 9995WX·9980X(주황 캐리어 프레임), ROG MAXIMUS Z690 EXTREME(I/O 덮개의 LED 점 행렬, 전원 버튼·Q-Code), MSI 프로젝트 제로 X870E·Z890(뒷면 커넥터라 가장자리 전원 단자가 없는 보드, 위장 무늬 방열판), Pro WS TRX50-SAGE(나사 셋 sTR5 소켓, …",
  },
  {
    version: "1.4.0",
    date: "2026-11-20",
    summary:
      "브랜드와 상품 이름에 영어를 함께 적었습니다. 영문 이름: 이름에 한글이 있는 상품 260개(직접 올린 상품 123개, V에서 가져온 상품 137개)에 제조사의 영문 제품명을 붙임(nameEn). 예: 두카티 파니갈레 V4 S → Ducati Panigale V4 S, 허먼밀러 뉴 에어론 → Herman Miller Aeron 브랜드 영문 표기: 한글 브랜드 30곳에 영문 표기를 붙임(brandEn). 삼성전자 Samsung Electronics, LG전자 LG Electronics, SK하이닉…",
  },
];
