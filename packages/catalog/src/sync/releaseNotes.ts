// 자동 생성 파일. packages/catalog/scripts/sync-release-notes.mjs가 CHANGELOG.md에서 만든다. 손으로 고치지 않는다.
import type { ReleaseNote } from "./rss";

export const releaseNotes: ReleaseNote[] = [
  {
    version: "1.13.0",
    date: "2026-12-08",
    summary:
      '상품 그림에 생성 이미지 사진을 더했습니다. 사진이 있는 상품은 구도(옆면·뒷면)를 고를 수 있습니다. 추가: 사진 그림 49개 상품의 WebP 사진(apps/shop/public/art/, 구도마다 한 장). 구도 등록부 photoArtViews에 올리고, 등록된 상품은 SVG 대표 그림 대신 사진을 씀 추가: 카테고리 추천순에서 카테고리별 대표 상품(34개)이 맨 앞에 옴 변경: 피닉스 키보드의 이름을 "Phoenix Keyboard TKL"로 바꿈 변경: 상품 그림 정책을 바꿈(AGENTS…',
  },
  {
    version: "1.12.0",
    date: "2026-12-08",
    summary:
      'React 19.3의 최신 API로 리팩터링했습니다. 디자인과 오프라인 동작은 그대로입니다. 추가: 상품 카드의 그림을 누르면 상세 화면의 큰 그림 자리로 이어져 커지는 화면 전환(<ViewTransition>, entities/product의 ArtTransition). 화면 전체는 지금처럼 바로 바뀌고, 하단 "효과" 끄기와 동작 줄이기에서는 움직이지 않음 수정: 홈 캐러셀에서 옆 테이프를 마우스로 눌러도 넘어가지 않던 문제. 옆 테이프 자체에 inert를 걸어 브라우저가 클릭을 보내지 않았…',
  },
  {
    version: "1.11.6",
    date: "2026-12-07",
    summary:
      "변경: 의존성 갱신(Dependabot #66·#67 내용을 ryushin01 커밋으로 반영). turbo 2.11.13, vitest·@vitest/coverage-v8 5.1.1, @sentry/browser 11.17.0, @electric-sql/pglite 0.6.0, @testing-library/jest-dom 8.0.0(vitest 5 지원, 이 저장소는 이미 vitest 5) 외 4개",
  },
  {
    version: "1.11.5",
    date: "2026-12-07",
    summary:
      "수정: 쇼핑몰 제품 상세의 제품명 줄 간격을 leading-[0.95]에서 leading-[1.2]로 늘려 두 줄로 접힐 때 글자가 겹치지 않게 함 변경: 어드민 대시보드에서 누적 매출(02) 칸을 넓힘(넓은 화면에서 4칸 너비, 좁은 화면에서 한 줄 전체). 나머지 지표(01·03·04·05)는 그 아래 줄로 내려감",
  },
  {
    version: "1.11.4",
    date: "2026-12-06",
    summary:
      "변경: 쇼핑몰의 영문·숫자 제목·본문 글꼴을 Bodoni Moda·IBM Plex Sans KR의 영문에서 Teko(@fontsource/teko, 라틴 400·500·700)로 바꿈. 한글(본명조·IBM Plex Sans KR·나눔고딕코딩)과 영문 라벨(IBM Plex Mono), 어드민은 그대로 제거: 쓰지 않는 @fontsource-variable/bodoni-moda 의존성 보류: 한글 글꼴 넥슨 풋볼고딕은 눈누 라이선스 요약에 '복제·배포 금지'가 있어 적용하지 않음",
  },
  {
    version: "1.11.3",
    date: "2026-12-06",
    summary: "보안: 오버라이드로 minimatch 11.0.10(공유 패턴 캐시의 프로토타입 키 우회, 2026-12-05 경고)으로 올림(개발 도구 경로)",
  },
  {
    version: "1.11.2",
    date: "2026-12-06",
    summary:
      "배포를 자동으로 바꿨습니다. main에 병합되면 .github/workflows/deploy.yml이 pnpm build:demo && pnpm deploy:demo로 두 정적 데모 Worker에 올립니다. 저장소 시크릿 CLOUDFLARE_API_TOKEN(Workers 편집 권한)·CLOUDFLARE_ACCOUNT_ID를 쓰고, 없으면 건너뜁니다 매일 V 카탈로그 동기화(gear-sync.yml)가 바뀐 것을 main에 올리면 배포 워크플로를 바로 부릅니다(그동안은 동기화돼도 운영에 다시 올…",
  },
  {
    version: "1.11.1",
    date: "2026-12-06",
    summary:
      'V 배치도가 Cloudflare Pages로 옮겨 가 주소가 바뀌었습니다. 수정: 매일 동기화(gear-sync.yml → packages/catalog/scripts/sync-v-feed.mjs)가 받는 V 제품 피드와 상품 화면의 "V에서 배치해 보기" 링크(V_PLANNER_URL)를 새 주소 https://v-ryushin01.pages.dev로 바꿈(옛 v-setup-planner-ryushin01.vercel.app은 402). 문서(INTEGRATION·deploy)도 맞춤',
  },
  {
    version: "1.11.0",
    date: "2026-12-06",
    summary:
      "공개 데모를 Vercel에서 Cloudflare Workers(정적 자산)의 브라우저 데모로 옮깁니다. 2026-12-06 Vercel 팀(Hobby)이 무료 사용량(Fluid Active CPU) 초과로 2027-01-05까지 일시 중지되어 모든 주소가 402를 내기 때문입니다. Cloudflare Workers 무료 요금제(요청당 CPU 10ms, 비밀값 없이)로는 서버 DB를 쓸 수 없어(서버 안 데모 DB PGlite는 시작과 질의 한 번에 CPU 약 2.6초, Neon은 비밀값 필요),…",
  },
  {
    version: "1.10.5",
    date: "2026-12-05",
    summary:
      "개발 도구만 바뀝니다. 화면과 기능은 그대로입니다. 추가: 앱별 번들 분석 명령 pnpm --filter shop analyze·pnpm --filter admin analyze. Turbopack 빌드에는 @next/bundle-analyzer(webpack 전용)가 맞지 않아 Next.js 내장 next analyze를 씁니다. 빌드 결과와 번들은 바뀌지 않습니다",
  },
];
