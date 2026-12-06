// 자동 생성 파일. packages/catalog/scripts/sync-release-notes.mjs가 CHANGELOG.md에서 만든다. 손으로 고치지 않는다.
import type { ReleaseNote } from "./rss";

export const releaseNotes: ReleaseNote[] = [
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
];
