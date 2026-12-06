// 자동 생성 파일. packages/catalog/scripts/sync-release-notes.mjs가 CHANGELOG.md에서 만든다. 손으로 고치지 않는다.
import type { ReleaseNote } from "./rss";

export const releaseNotes: ReleaseNote[] = [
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
];
