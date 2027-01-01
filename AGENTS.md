# My First Gear — 에이전트 작업 안내

이 저장소에서 일하는 에이전트(Codex, Claude Code 등)를 위한 규칙입니다. 자세한 설명은 [개발 가이드](docs/DEVELOPMENT.md), [디자인 시스템](docs/DESIGN_SYSTEM.md), [배포](docs/DEPLOYMENT.md), [접근성 점검표](docs/accessibility.md), [시퀀스 다이어그램](docs/sequence-diagrams.md), [아키텍처](docs/ARCHITECTURE.md), [API](docs/API.md), [외부 연동](docs/INTEGRATION.md), [런북](docs/RUNBOOK.md), [ADR](docs/adr/001-fsd-cache-components-monorepo.md), [로드맵](ROADMAP.md), [보안](SECURITY.md)에 있습니다. 이 파일은 손으로 관리합니다(`next dev`의 자동 안내는 각 앱 `next.config.ts`의 `agentRules: false`로 끔). 이 저장소의 Next.js 16은 학습 데이터와 API·규칙·파일 구조가 다를 수 있으니, 코드를 쓰기 전에 앱 폴더의 `node_modules/next/dist/docs/`에서 해당 안내를 읽고 지원 중단(deprecation) 안내를 따릅니다.

## 1. 프로젝트 개요

- 컴퓨터 부품·데스크 셋업부터 오디오·악기·자전거·캠핑까지 첫 장비를 고르는 기어 숍 포트폴리오입니다. PC 견적과 호환성 검사, 모의 결제를 하고, [V](https://github.com/ryushin01/V)와 제품 목록을 매일 주고받습니다. 가격·재고·주문은 모두 가상 데이터입니다.
- 화면 축: 쇼핑몰(`apps/shop`) · 어드민(`apps/admin`).
- 쇼핑몰: https://my-first-gear-ryushin01.ryushin01.workers.dev/ · 어드민: https://my-first-gear-admin-ryushin01.ryushin01.workers.dev/ (Cloudflare Workers(정적 자산) 정적 데모, 브라우저 DB. 데모 비밀번호·회원은 README 참고)

## 2. 기술 스택과 구조

- pnpm 워크스페이스 + Turborepo 모노레포. Next.js 16(App Router, Cache Components), React 19.3, TypeScript, 쇼핑몰 UnoCSS(`presetWind4`), 어드민 Bulma 1, PostgreSQL(Neon, 로컬·테스트는 PGlite), Drizzle ORM, 서버 액션.
- `apps/shop`, `apps/admin` / `packages/catalog`(상품·호환성 검사·V 피드 동기화, 순수 TS), `packages/gear-art`(상품 SVG, 그림 코드는 `@mfg/gear-art/server` 서버 전용), `packages/hooks`(중복 제출 잠금), `packages/db`(스키마·쿼리·마이그레이션·로컬 DB).
- 두 앱은 Feature-Sliced Design v2.1. 층 순서(위가 아래를 가져옴): `_app` → `_pages` → `widgets` → `features` → `entities` → `shared`.
  - Next의 `app/` 라우트는 `_pages`를 다시 내보내기만 합니다.
  - 한 페이지에서만 쓰는 코드는 그 페이지 슬라이스에 두고, 두 곳 이상에서 쓰면 features·widgets로 올립니다.
  - 같은 계층의 교차 가져오기는 `@x` 공개 API로만 합니다. 서버 전용 코드는 `index.server.ts`로 내보냅니다.
  - Steiger를 `pnpm lint` 안에서 돌립니다. `fsd/typo-in-layer-name`만 끕니다.

## 3. 설치·개발 명령

- Node.js 24(`.nvmrc`), pnpm 12(`packageManager: pnpm@12.16.1`).

```bash
nvm use
corepack enable pnpm
pnpm install
pnpm dev                      # 로컬 DB(PGlite) 하나로 쇼핑몰 http://localhost:3000 · 어드민 http://localhost:3001
pnpm build && pnpm start      # 프로덕션 빌드를 같은 방식으로
pnpm --filter shop dev:db     # 앱 하나만(로컬 DB + 쇼핑몰)
pnpm --filter admin dev:db    # 같은 DB 폴더로 어드민만
```

- 루트 `pnpm dev`·`pnpm start`는 `.env`·인터넷 없이 로컬 DB(PGlite, `apps/shop/.local-db`)에 마이그레이션·시드를 넣고 두 앱을 띄웁니다. 포트(`MFG_SHOP_PORT`·`MFG_ADMIN_PORT`), `pnpm dev:turbo`, DB가 없거나 끊길 때의 임시 데모 DB(`MFG_DEMO_DB=off`면 끔), 재방문 오프라인용 서비스 워커는 [로컬 개발](docs/DEVELOPMENT.md#로컬-개발)에 있습니다.
- PGlite 폴더는 한 프로세스만 열 수 있어 루트 `pnpm dev`와 앱별 `dev:db`를 함께 띄우지 않습니다.
- 글꼴은 `@fontsource/*` 패키지만 써서 **빌드도 인터넷 없이** 됩니다. `next/font/google`은 쓰지 않습니다(`src/_app/fonts/fonts.test.ts`가 검사).
- 스키마를 바꾸면 `pnpm --filter @mfg/db db:generate`로 새 마이그레이션을 만들어 커밋합니다.
- README 화면: 먼저 `pnpm build`, 그다음 `pnpm --filter admin screenshots`.
- 환경 변수의 이름과 뜻은 [로컬 개발](docs/DEVELOPMENT.md#로컬-개발)과 [배포](docs/DEPLOYMENT.md#1-쇼핑몰-프로젝트-서버-배포)의 표, `apps/*/.env.example`에 있습니다. `.env` 없이도 로컬 개발·검사·정적 데모가 됩니다.

## 4. 검사·테스트 명령

`pnpm check`(`scripts/check.mjs`) 하나가 CI와 같은 검사를 돌립니다(아래 다섯 단계). PR 전에 로컬에서 돌립니다.

```bash
pnpm install --frozen-lockfile
pnpm --filter shop exec playwright install --with-deps chromium   # 처음 한 번
pnpm check                # 아래 다섯 단계를 차례로
pnpm check static         # 형식, ESLint(turbo)+Steiger, Stylelint(lint:css), 타입, 단위 테스트(Vitest 커버리지 기준 포함)
pnpm check build          # 두 앱 프로덕션 빌드
pnpm check e2e [shop|admin] [--shard=1/2]   # 쇼핑몰·어드민 E2E(외부 요청 차단·.env 없음·재방문 오프라인·시각 회귀 포함)
pnpm check budget         # 번들 크기(두 앱 .size-limit.json), Lighthouse CI(빈 포트, 결과는 .lighthouseci/ 파일)
pnpm check demo           # 정적 데모 빌드(pnpm build:demo)와 데모 E2E(apps/*/e2e-demo, 로컬 정적 서버)
```

- 커밋 전: husky가 `lint-staged`(`lint-staged.config.mjs`)로 바뀐 파일에 ESLint(앱별)·Stylelint·Prettier를 돌립니다(`prepare`가 설치, `--no-verify` 금지). 훅은 그 전에 gitleaks로 커밋할 변경에 비밀값이 있는지 보고(설치돼 있을 때만, `brew install gitleaks`), CI는 커밋 기록 전체를 봅니다.
- 커버리지(v8, `vitest.coverage.ts`): 로직 계층은 줄·문장·함수·분기 80% 이상, 앱 전체는 기준선 이상입니다([대상과 기준선](docs/DEVELOPMENT.md#테스트)). 기준을 낮추지 말고 테스트를 더합니다.
- 시각 회귀(`apps/*/e2e/visual.spec.ts`)는 리눅스에서만 돌고 기준 이미지는 CI가 만듭니다. 화면을 의도해서 바꿨으면 CI 실패 결과물(`e2e-*`)의 새 이미지로 기준 이미지를 바꿔 커밋합니다. 레퍼런스·다른 서비스 화면은 찍지 않습니다.
- 이미 있는 예산(쇼핑몰 `.size-limit.json`)과 Lighthouse 기준(`lighthouserc.json`)의 숫자는 바꾸지 않습니다. 넘으면 고치거나 보고합니다.
- CI는 문서(`docs/`, `*.md`)만 바뀌면 정적 검사만 하고, 모든 작업 결과를 `check` 작업 하나로 모읍니다([CI 구성](docs/DEVELOPMENT.md#테스트)).
- `pnpm --filter shop test:smoke`는 운영 주소를 읽기 전용으로 검사합니다. 배포 뒤 Actions에서 `.github/workflows/smoke.yml`을 직접 실행합니다.
- E2E를 다시 돌릴 때는 예전 서버를 끄고 `.next`를 지운 뒤 빌드합니다.
- **Testing Library 원칙**: 구현 세부가 아니라 사용자가 보는 동작을 검사하고, 요소는 역할·이름(`getByRole`)으로 찾습니다(Cache Components가 숨긴 화면이 DOM에 남으므로 E2E도 보이는 요소만 고름). 단위·컴포넌트는 Vitest + Testing Library(컴포넌트 옆 `*.test.tsx`), 화면 흐름은 Playwright E2E, 접근성은 axe(`src/components.a11y.test.tsx`와 E2E, 명도 대비는 E2E에서만)로 검사합니다.
- 버그를 고치면 고치기 전에 실패하는 테스트를 함께 넣습니다.

## 5. 코드 스타일

- **TypeScript strict**(앱·패키지 `tsconfig.json`마다 `strict: true`)를 유지합니다. `any`·`as` 단언·`@ts-ignore`는 피합니다. TypeScript는 typescript-eslint 지원 때문에 5에 머뭅니다(Dependabot 설정).
- 코드 모양은 **Prettier**(`.prettierrc.json`의 `printWidth: 150`)를 따릅니다. 마크다운·`pnpm-lock.yaml`·마이그레이션 스냅숏·`vFeed.ts`는 Prettier에서 뺍니다. ESLint에는 서식 규칙이 없습니다. CSS는 Stylelint(`stylelint.config.mjs`, `stylelint-config-standard`, 클래스는 BEM 소문자)를 지킵니다. Biome은 쓰지 않습니다.
- 고정 id를 쓰지 않습니다(Cache Components가 이전 화면을 숨긴 채 남겨 id가 겹침). 클라이언트는 `useId`, 서버 컴포넌트는 화면마다 다른 접두사를 씁니다.
- 중복 제출은 `useSubmitLock`/`useActionFormLock`(`packages/hooks`)의 `useRef` 잠금으로 막습니다.
- 디자인(1.2.0부터 HUD 화면, 글꼴 조합)은 [디자인 시스템](docs/DESIGN_SYSTEM.md)(토큰·글꼴·부품)과 [개발 가이드](docs/DEVELOPMENT.md#디자인-기준-쇼핑몰)를 따릅니다. 로고는 바꾸지 않습니다.
- 접근성은 **WCAG 2.2와 KWCAG 2.2**를 따르고([접근성 점검표](docs/accessibility.md)), 자동 검사는 eslint-plugin-jsx-a11y(recommended 전체)와 axe(Vitest·Playwright)로 합니다:
  - 네이티브 요소를 먼저 씁니다(`<button type="button">`, `<a href>`, `<dialog>`).
  - 텍스트 대비 4.5:1 이상(어드민은 1.7.0부터 사용자 지시로 레퍼런스 색을 써서 예외, 어드민 E2E의 axe에서 `color-contrast`만 끔), 모든 기능은 키보드로 되고 초점 표시를 지우지 않습니다.
  - 조작 요소는 24×24px 이상(헤더 링크 32px, 버튼 44px)이며 E2E가 24px 미만을 검사합니다.
  - 폼은 레이블·필수 표시·도움말·오류를 `aria-describedby`로 잇고, 실패하면 오류 요약으로 초점을 옮기며 입력값을 되살립니다. 화면 전환 없이 바뀌는 안내는 `role="status"`입니다.
  - 움직이는 효과는 하단 "효과" 토글과 `prefers-reduced-motion`으로 멈출 수 있어야 합니다.

### 점검 시 고치지도 묻지도 않는 것(사용자 결정)

- 어드민의 레퍼런스 색(`#005a8e` 한 가지 파랑, 점 격자 바탕, 진입 연출)과 그에 따른 글자 대비 예외(1.7.0, 2026-11-23). 어드민 E2E의 axe에서 `color-contrast` 규칙만 빼고 나머지는 그대로 검사하며, 쇼핑몰은 모든 규칙을 검사합니다([까닭](docs/DESIGN_SYSTEM.md)).

## 6. Git·PR

- 흐름은 **GitHub Flow**입니다. `main`에 직접 커밋·푸시하지 않고, 최신 `main`에서 브랜치를 만들어 PR로만 병합합니다. `main`의 필수 검사는 `check`입니다. 예외로 `.github/workflows/gear-sync.yml`이 매일 V 카탈로그 동기화(`chore: V 카탈로그 동기화`)를 CI 전체로 검사한 뒤 `main`에 fast-forward로 올립니다([흐름](docs/INTEGRATION.md#v-연동)).
- 브랜치 이름: `feat/…`, `fix/…`, `refactor/…`, `docs/…`, `test/…`, `chore/…`, `release/…`. 기능 브랜치는 `feat/v1.5.0-premium-art`처럼 버전을 넣어 왔습니다.
- 커밋 메시지는 **Conventional Commits**(`<타입>: <한국어 요약>`)입니다. 타입은 `feat`, `fix`, `refactor`, `perf`, `docs`, `test`, `style`, `chore`, `ci`, `build`입니다. 실제 예: `feat: 브랜드와 상품 이름에 영어를 함께 적음(영어 병기), 1.4.0`, `fix: 리뷰 반영 — 고대비 모드에서도 ON/OFF 토글의 켜진 칸이 보이게`. 이 저장소는 버전을 `, 1.4.0`처럼 쉼표 뒤에 붙이고, PR 제목은 `1.5.0: 고가 상품 44개 실사풍 그림`처럼 버전을 앞에 적어 왔습니다(표준의 끝 `(x.y.z)`와 다른 점).
- **기여자는 ryushin01만 남깁니다.** 커밋 작성자는 항상 ryushin01(`ryushin0 <141554987+ryushin01@users.noreply.github.com>`)입니다. 이 저장소는 백엔드 코드가 있는 저장소라 공동 작성자 줄은 `Co-Authored-By: <실제로 작업한 모델> <noreply@anthropic.com>`(모델 이름은 고정하지 않고 그 커밋을 만든 모델로 적음, 예: `Claude Fable 5.2`) 하나만 넣습니다.
- GitHub Actions가 커밋하는 워크플로는 작성자를 ryushin01로 설정합니다(`github-actions[bot]` 금지). Dependabot PR은 그대로 병합하지 말고 같은 변경을 ryushin01 커밋으로 다시 만들어 병합합니다. `gear-sync.yml`도 ryushin01로 커밋합니다.
- **Semantic Versioning**(주.부.수): 버전은 루트 `package.json`의 `version`과 README 버전 배지에서 맞춥니다. **Keep a Changelog**를 따라 `CHANGELOG.md`에 `## x.y.z - YYYY-MM-DD` 절을 더하되, 내용은 소제목 없이 요약과 `-` 목록이고 `[Unreleased]` 절은 쓰지 않습니다(표준과 다른 점). `CHANGELOG.md`를 고치면 `node packages/catalog/scripts/sync-release-notes.mjs`로 RSS 업데이트 소식(`releaseNotes.ts`)도 다시 만들어 함께 커밋합니다(`releaseNotes.test.ts`가 검사).
- 병합은 squash(제목 끝 `(#번호)`)로 합니다(#96까지는 merge commit, #97부터 squash). 원격 브랜치 삭제는 저장소 설정에 맡깁니다.
- CI가 통과하면 CodeRabbit 리뷰를 기다리지 않고 병합합니다. 이미 달린 지적 중 맞는 것은 반영합니다. Actions가 돌지 않으면 4절의 검사를 로컬에서 통과한 뒤 병합합니다.

## 7. 배포·릴리스

- 1.11.0부터 운영은 **Cloudflare Workers(정적 자산) 정적 데모** 두 프로젝트(`my-first-gear-ryushin01`, `my-first-gear-admin-ryushin01`)입니다. `pnpm build:demo`가 서버 코드를 지우지 않고 브라우저용으로 바꿔 끼웁니다: 라우트 `*.dynamic.ts(x)`는 서버 빌드에만, 소스 옆 `*.demo.ts(x)`는 데모 빌드에서 원래 파일 대신 들어가고 DB는 브라우저 PGlite입니다([자세한 것](docs/DEPLOYMENT.md#정적-데모-빌드가-바꾸는-것-scriptsstatic-demo)).
- **서버·DB(drizzle 스키마 `packages/db/src`, 마이그레이션 `packages/db/migrations`)를 바꾸는 PR은 배포 전 대표(유신) 승인 대상입니다.** 병합이 곧 배포라 승인 전에는 병합하지 않습니다([승인과 마이그레이션 절차](docs/DEPLOYMENT.md#db-변경-승인과-마이그레이션)).
- 배포는 `main`에 병합되면 `.github/workflows/deploy.yml`이 `pnpm build:demo && pnpm deploy:demo`로 합니다. V 카탈로그 동기화도 바뀌면 이 워크플로를 부르고, 이 컴퓨터에서도 같은 명령으로 올릴 수 있습니다. 문제가 생기면 [되돌리는 방법](docs/DEPLOYMENT.md#되돌리는-방법)을 따릅니다.
- 서버 배포(Vercel·Neon)로 돌아가는 법은 [배포](docs/DEPLOYMENT.md#되돌리는-방법-서버-배포로)에 있습니다(마지막 Vercel 판 `v1.10.5`).
- 배포 뒤 두 주소가 200이고 보안 헤더(`_headers`)가 붙는지 확인하고, `smoke.yml`(Actions에서 직접 실행, 기본 대상은 Workers 주소)로 읽기 전용 스모크 테스트를 돌립니다.
- 릴리스: 병합 뒤 `vX.Y.Z` 태그와 같은 이름의 GitHub 릴리스(대상은 병합 커밋 전체 SHA, 본문은 `CHANGELOG.md`의 해당 절)를 만듭니다.
- 릴리스 뒤 `bash ~/Documents/Archive/Backup/backup.sh`를 돌려 DONE을 확인합니다.
- 보관함 계획 문서 `~/Documents/Obsidian Vault/01_Projects/My-First-Gear/My-First-Gear v1.0.0 고도화 계획.md`에 날짜와 진행 기록을 남깁니다.
- 소개가 크게 바뀌면 프로필 저장소 `ryushin01/ryushin01` README의 프로젝트 표를 고칩니다(버전 숫자는 자동 갱신).

## 8. 보안·주의사항

- **상태는 명령 결과로만 말합니다.** CI·배포·릴리스가 "통과했다", "끝났다"는 실제 명령 결과(`gh pr checks`, `wrangler deployments list`, 주소 응답 코드)로 확인한 뒤에 말합니다.
- **먼저 묻기:** 새 런타임 의존성 추가, 빌드 설정(`next.config.ts`, `scripts/static-demo/`, `turbo.json`) 변경, 운영 DB에 닿는 마이그레이션.
- **절대 금지:** 비밀값을 `NEXT_PUBLIC_*`에 넣기, `.env*` 커밋, `eslint-disable`·`--no-verify`로 검사 우회, `main`에 직접 푸시(동기화 워크플로 예외).
- 비밀값과 `.env.local`, `.local-db`를 커밋하지 않습니다. 정적 데모에는 비밀값이 없고, 서버 배포의 비밀은 Vercel에 Sensitive로 넣습니다. `MFG_REVALIDATE_SECRET`은 두 앱이 같아야 합니다.
- **마이그레이션 규칙**: 이미 적용된 마이그레이션은 고치거나 지우지 않고 새 파일로 더합니다. 운영 DB에 `drizzle-kit push`를 쓰지 않습니다.
- DB 연결은 운영 환경에만 있습니다. 미리보기에서 DB가 필요하면 Neon 프리뷰 브랜치와 `MFG_MIGRATE_ON_PREVIEW=1`을 씁니다.
- 보안 헤더(CSP `frame-ancestors` 등, `X-Frame-Options`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`)는 두 앱의 `next.config.ts`에서 유지합니다(정적 데모 빌드가 같은 값을 `_headers`로 옮김). 어드민은 `noindex`입니다.
- Sentry에는 사용자 정보·쿠키·헤더·쿼리 문자열을 보내지 않습니다. 문자·메일 발송처럼 비용이 드는 기능은 넣지 않습니다.
- 상품 그림은 코드로 그린 SVG와 사진 그림(생성 이미지를 WebP로 줄인 것)을 함께 씁니다. 사진은 `gear-photos/<slug>/`에 넣고 `pnpm photos`를 돌립니다([사진 그림](docs/art-views.md#사진-그림)). 만들어지는 목록 `packages/gear-art/src/photoCounts.generated.ts`는 손으로 고치지 않습니다. 참고 사이트의 자료는 가져오지 않습니다.
- V 피드(`packages/catalog/src/sync/vFeed.ts`)는 매일 동기화 워크플로가 고쳐 `main`에 올리는 파일입니다(Prettier에서도 뺌). 같은 파일을 고치는 PR은 동기화 커밋과 겹칠 수 있습니다.

## 9. 공통 규칙

규칙은 3계층입니다. 1층 전역(`~/.claude/CLAUDE.md`, OpenCode는 `~/.config/opencode/AGENTS.md`로 같은 파일) → 2층 ryushin01 공통(`~/Documents/GitHub/CLAUDE.md`, Claude Code만 읽음) → 3층 이 파일. 충돌하면 이 파일이 우선합니다. 2층을 읽지 못하는 도구를 위해 핵심을 아래에 요약합니다.

- 답변·커밋·PR·문서·주석은 한국어로 씁니다.
- 허락을 묻지 않고 끝까지 진행한 뒤 결과를 한 번에 보고합니다. 비용이 드는 일·비밀값 생성·디자인 변경·되돌리기 어려운 일·다른 조직 저장소에 공개로 글 올리기는 진행 전에 보고하고 결정을 받습니다.
- 사용자의 진행 중인 작업을 보호합니다. 로컬 작업 트리에 변경이 있으면 `git worktree add /tmp/<이름> -b <브랜치> origin/main`에서 작업하고 끝나면 지웁니다.
- 사용자가 배포일을 정하면 그 전에는 PR만 올려 둡니다(병합하면 배포됨).
- 공개 데모에 실제 DB 접속 정보·유료 API 키·로컬 `.env` 값을 넣지 않고, 데모 모드가 꺼지면 원래 동작이 그대로여야 합니다.
- 문서만 바뀐 병합은 버전·릴리스를 생략합니다(2026-12-13 사용자 결정).
- 코드 주석(2026-12-08 사용자 결정): 로직·화면 코드는 의미 있는 줄에만 한국어 주석을 달고 뻔한 줄은 생략합니다. 데이터·생성 파일은 맨 위 설명만 둡니다. 기존 주석은 그대로 두고 새로 쓰거나 고치는 코드에만 적용합니다.
- 다른 세션에 공지할 때는 Paseo의 ryushin01 그룹 세션에만 보냅니다.

## 10. 결정·WBS

- 질문·답·결정 전문은 [`docs/DECISIONS.md`](docs/DECISIONS.md)에 남기고, 핵심 결정만 아래에 한 줄로 더합니다.
- 작업 분해는 파트별 [`docs/wbs/`](docs/wbs/README.md)에 씁니다.

### 결정

- 아직 없음
