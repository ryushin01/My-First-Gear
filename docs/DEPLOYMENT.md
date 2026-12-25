# 배포

지금(1.11.0부터) 쇼핑몰과 어드민은 **Cloudflare Workers(정적 자산)의 정적 데모 두 프로젝트**로 배포합니다. 서버 없이 브라우저 안의 DB(PGlite, IndexedDB)로 회원·주문·후기·어드민 처리가 돕니다.
서버 배포(Vercel 두 프로젝트 + Neon)는 코드와 설정을 그대로 남겨 두었고, 2027-01-05 이후 [되돌리는 방법](#되돌리는-방법-서버-배포로)대로 다시 쓸 수 있습니다.

- 까닭: 2026-12-06 Vercel 팀(`ryushin0s-projects`, Hobby)이 무료 사용량(Fluid Active CPU) 초과로 2027-01-05까지 일시 중지되어 옮겼습니다.
- Cloudflare Workers 무료 요금제(요청당 CPU 10ms, 비밀값 없이)로는 서버 DB를 쓸 수 없어(서버 안 데모 DB PGlite는 시작과 질의 한 번에 CPU 약 2.6초, Neon은 비밀값 필요) 브라우저 데모로 다시 짰습니다.

## 정적 데모 (Cloudflare Workers 정적 자산)

| 앱 | Worker(정적 자산만, `apps/<앱>/wrangler.jsonc`) | 운영 주소 |
|---|---|---|
| 쇼핑몰 | `my-first-gear-ryushin01` | https://my-first-gear-ryushin01.ryushin01.workers.dev/ |
| 어드민 | `my-first-gear-admin-ryushin01` | https://my-first-gear-admin-ryushin01.ryushin01.workers.dev/ |

V 배치도가 매일 받는 상품 피드는 https://my-first-gear-ryushin01.ryushin01.workers.dev/feed/gear.json (빌드할 때 만든 정적 JSON)입니다.

### 빌드와 배포

```bash
pnpm build:demo                       # 두 앱 정적 데모 빌드 → apps/shop/out, apps/admin/out (_headers·_redirects 포함)
pnpm --filter shop test:e2e:demo      # 정적 데모 E2E(로컬 정적 서버, scripts/static-demo/serve.mjs)
pnpm --filter admin test:e2e:demo
pnpm deploy:demo                      # 앱마다 wrangler deploy(정적 자산만 있는 Worker)
```

- `main`에 푸시(병합)되면 `.github/workflows/deploy.yml`이 `pnpm build:demo && pnpm deploy:demo`를 돌립니다. 저장소 시크릿 `CLOUDFLARE_API_TOKEN`(Workers 편집 권한)·`CLOUDFLARE_ACCOUNT_ID`를 쓰고, 없으면 무엇이 없는지 알리고 실패합니다(1.16.4). GitHub `production` 환경은 `main`에서만 쓸 수 있습니다. 올린 뒤에는 두 운영 주소가 응답하는지 확인하고 응답하지 않으면 실패합니다. 손으로 올릴 때는 Actions에서 Deploy를 실행하거나 `wrangler login`(OAuth)이 된 컴퓨터에서 위 명령을 돌립니다.
- Cloudflare Pages가 아니라 Workers 정적 자산을 쓰는 까닭: 2026-12-06 이 계정의 Pages 프로젝트 수가 한도(20개)에 닿아 새 프로젝트를 만들 수 없었습니다. Workers 정적 자산도 `_headers`·`_redirects`를 그대로 따르고, 정적 파일 요청은 Worker 코드를 거치지 않습니다(`html_handling: auto-trailing-slash`, `not_found_handling: 404-page`).
- `pnpm dev`·`pnpm build`(서버 빌드)는 그대로입니다. 정적 데모는 `MFG_STATIC_DEMO=1`일 때만 다르게 빌드됩니다.

### 정적 데모 빌드가 바꾸는 것 (`scripts/static-demo/`)

서버 코드는 지우지 않고 빌드할 때만 바꿔 끼웁니다. 데모 모드를 끄면(`MFG_STATIC_DEMO` 없음) 원래 서버 빌드와 같습니다.

- `output: "export"`(webpack)로 정적 파일만 만들고, Cache Components는 끕니다(`withStaticDemo.mjs`).
- 요청이 필요한 라우트(`route.dynamic.ts`: 공유 미리보기 `/share/*`, 공유 이미지 `/api/og/*`, 크론, 캐시 갱신, 데모 DB 상태, 어드민 `proxy.dynamic.ts`)는 서버 빌드에만 들어갑니다(`pageExtensions`).
- 소스 파일 옆에 `<이름>.demo.ts(x)`가 있으면 그 파일로 바꿔 끼웁니다. FSD 슬라이스의 공개 API는 그대로이고 그 뒤에서 갈라집니다.
  - `packages/db/src/client.demo.ts`: 브라우저 PGlite(`idb://mfg-demo`)에 운영과 같은 마이그레이션(시드 포함)을 적용하고, 처음 만든 DB에는 어드민에서 처리해 볼 주문 세 건·상담 한 건을 넣습니다(`seedDemoOrders`).
  - 쇼핑몰 `entities/member/api/session.demo.ts`: Auth.js 대신 브라우저 DB의 세션 토큰(localStorage).
  - 요청 때 DB를 읽던 서버 컴포넌트(마이페이지 `MyContent`, 상품 후기·질문 목록, 어드민 모든 화면)는 `*.demo.tsx`가 같은 컴포넌트를 브라우저에서 돌려 그립니다(`useClientRender`, 어드민 `clientPage`). 어드민 로그인 확인은 proxy 대신 이 안에서 합니다.
  - 데모 안내(`DemoNotice.demo.tsx`, `DemoDbNotice.demo.tsx`): "브라우저 데모" 안내와 **데모 데이터 처음 상태로** 버튼(서버 크론과 같은 `resetDemoData` + 시작 주문).
- 서버 액션 파일의 `"use server"`·`"use cache"`를 지워 같은 함수가 브라우저에서 돌고, `next/headers`(쿠키는 `document.cookie`)·`next/cache`(갱신 함수는 화면 다시 읽기 이벤트)·`next/server`·`server-only`·`node:crypto`(`@noble/hashes`, 시드 회원 scrypt 해시와 같은 결과)는 브라우저용 대역으로 바꿉니다.
- 응답 헤더는 서버 빌드의 `next.config.ts` 보안 헤더를 그대로 `_headers`로 옮깁니다(어드민 `X-Robots-Tag: noindex` 포함). 확장자 없는 OG 이미지에는 `Content-Type: image/png`를 붙입니다.
- `_redirects`: 쇼핑몰 `/share/build`·`/share/setup`은 견적·셋업 화면으로 302, 어드민 `/orders/:id`는 정적 빈 자리 화면 `/orders/_`로 200(화면이 주소에서 주문 번호를 읽음).

### 정적 데모의 한계

- 데이터는 방문한 브라우저 안에만 있습니다. 쇼핑몰과 어드민은 주소가 달라 DB를 나누지 않습니다(쇼핑몰에서 낸 주문은 어드민에 보이지 않음). 어드민에는 시작 주문이 있습니다.
- 매일 새벽 데모 초기화 크론은 없습니다. 화면 위 "데모 데이터 처음 상태로" 버튼으로 되돌립니다.
- 공유 미리보기 카드(견적·셋업별 OG 이미지)와 "견적 이미지 보기"는 서버가 필요해 정적 데모에서는 빠집니다(상품·홈 OG 이미지는 빌드할 때 만든 파일).
- 로그인 시도 제한은 같은 함수로 돌지만 IP가 없어 이메일 기준만 적용됩니다. 비밀번호·세션은 브라우저 안 데이터라 보안 경계가 아닙니다(공개 데모).

### CPU 한도 확인

Worker 코드 없이 정적 자산만 올리므로 요청당 CPU 한도(10ms)와 무관하고, 정적 자산 요청은 Workers 무료 요청 수에도 세지 않습니다. 정적 자산 한도(무료 파일 2만 개, 파일 하나 25MiB)는 쇼핑몰 약 3,500개·가장 큰 파일 PGlite WASM 약 9MB로 넉넉합니다.

## 되돌리는 방법

배포 뒤 문제가 생기면 고치기보다 먼저 이전 배포로 돌립니다. 두 앱은 Worker가 따로라 문제가 있는 앱만 돌립니다. 이 컴퓨터(`wrangler login`됨)에서 합니다.

1. 최근 배포와 버전 ID를 봅니다(어드민은 `--name my-first-gear-admin-ryushin01`).

   ```bash
   npx --yes wrangler@4.161.0 deployments list --name my-first-gear-ryushin01
   ```

2. 정상이던 버전으로 돌립니다. 버전 ID를 빼면 바로 앞에 올린 버전으로 돌아갑니다.

   ```bash
   npx --yes wrangler@4.161.0 rollback <버전 ID> --name my-first-gear-ryushin01 --message "<까닭>"
   ```

   화면으로 하려면 Cloudflare 대시보드 **Workers & Pages → Worker 선택 → Deployments**에서 돌아갈 버전의 점 세 개 메뉴 → **Rollback**을 누릅니다.
3. 두 운영 주소가 200이고 문제가 사라졌는지 확인합니다(`smoke.yml`을 Actions에서 실행).
4. 바로 이어서 문제 커밋을 `git revert`한 PR을 병합합니다. `main`에 문제 코드가 남아 있으면 다음 병합이나 매일 도는 V 카탈로그 동기화가 그 코드를 다시 배포합니다.

- 최근 버전 100개까지만 돌아갈 수 있습니다(Cloudflare 문서, 2026-12-25 확인).
- 방문자 브라우저의 데모 DB에 이미 적용된 마이그레이션은 돌아가지 않습니다([되돌리기](#마이그레이션-되돌리기)).

## 되돌리는 방법 (서버 배포로)

마지막 Vercel 판은 태그 **`v1.10.5`**입니다. 2027-01-05 이후 Vercel 팀이 다시 열리면:

1. 새 브랜치에서 `git checkout v1.10.5 -- apps/shop/vercel.json apps/admin/vercel.json`으로 Vercel 설정(설치·빌드 명령, 크론, 지역 `sin1`, `main`만 배포)을 되살립니다. 서버 코드는 이 판에도 그대로 있으므로 다른 파일은 되돌리지 않아도 됩니다.
2. 운영 주소를 Vercel 주소로 되돌립니다: README·AGENTS.md·이 문서·`apps/shop/smoke`의 기본 주소, `scripts/static-demo/build.mjs`는 그대로 둬도 됩니다(정적 데모 전용).
3. Vercel 환경 변수(아래 1·2절, `NEXT_PUBLIC_SITE_URL`·`MFG_SHOP_URL`)를 Vercel 주소로 맞추고, PR로 병합하면 Vercel이 `main`을 배포합니다. `smoke.yml`은 Vercel 배포 이벤트로 다시 돕니다(`SMOKE_SHOP_URL`·`SMOKE_ADMIN_URL`을 Vercel 주소로 주거나 기본값을 되돌림).
4. Cloudflare Workers(정적 자산) 프로젝트는 지우지 않아도 됩니다(정적 데모를 함께 둘 수 있음).

아래 1·2절은 서버 배포(Vercel) 설정입니다.

> Vercel Hobby 요금제와 Neon 무료 요금제의 한도(빌드 시간, DB 용량·컴퓨트 시간, 크론 횟수)는 바뀔 수 있으니 공식 문서에서 확인하세요.

- **지역:** Neon 연동에서 고를 수 있는 지역 중 한국에서 가장 가까운 싱가포르(`sin1`)에 DB를 두고, 두 앱의 함수도 같은 지역에서 실행합니다(`vercel.json`의 `regions`). DB와 함수가 멀면 쿼리마다 왕복 시간이 쌓이므로 둘을 함께 옮깁니다.
- **프리뷰 배포:** DB 연결은 운영 환경에만 두었습니다. 프리뷰 배포는 운영 데이터를 건드리지 않고, 쇼핑몰은 코드의 기본 카탈로그로 화면만 보여 줍니다(주문·회원 기능은 "서버에 연결할 수 없음"으로 안내). 프리뷰에서도 DB가 필요하면 Neon 콘솔의 Vercel 연동 설정에서 프리뷰 브랜치를 켜고 `MFG_MIGRATE_ON_PREVIEW=1`을 넣습니다.

## 1. 쇼핑몰 프로젝트 (서버 배포)

| 설정 | 값 |
|---|---|
| Root Directory | `apps/shop` (루트 밖 파일 포함 켜기, 기본값) |
| Framework | Next.js |
| 설정 파일 | `apps/shop/vercel.json` (설치·빌드 명령, 크론. 1.11.0에서 지움, `v1.10.5`에서 되살림) |

- 빌드 명령은 `packages/db/scripts/migrate.mjs`로 Drizzle 마이그레이션(테이블, 상품 판매 정보·데모 회원·후기 시드)을 적용한 뒤 앱을 빌드합니다. 마이그레이션은 풀러를 거치지 않는 `DATABASE_URL_UNPOOLED`로 적용합니다.
- 프리뷰 배포에서는 마이그레이션을 건너뜁니다. Neon 연동에서 프리뷰마다 DB 브랜치를 만들도록 켰다면 `MFG_MIGRATE_ON_PREVIEW=1`을 프리뷰 환경 변수에 넣습니다.
- Vercel Cron이 매일 04:00(KST, `0 19 * * *` UTC)에 `/api/cron/reset-demo`를 부릅니다. 먼저 만료된 세션과 하루 지난 시도 기록을 지우고(항상), 데모 초기화로 주문·상담·회원(후기·문의·찜·견적 포함)을 지우고 판매 정보와 데모 회원·후기·질문을 시드 값으로 되돌린 뒤 캐시를 비웁니다. 실제 서비스로 운영할 때는 `MFG_DEMO_RESET=off`로 데모 초기화만 끕니다. Vercel이 보내는 `Authorization: Bearer $CRON_SECRET`이 맞을 때만 실행하고, 지운 개수를 함수 로그에 한 줄 남깁니다.

환경 변수:

| 이름 | 값 |
|---|---|
| `DATABASE_URL`, `DATABASE_URL_UNPOOLED` | Neon 연동이 운영 환경에 자동으로 넣음 |
| `MFG_SESSION_SECRET` | 회원 세션(Auth.js) 서명용 임의의 긴 문자열 (Sensitive). Auth.js `secret` 옵션으로 쓰므로 `AUTH_SECRET`은 넣지 않습니다 |
| `MFG_REVALIDATE_SECRET` | 캐시 갱신 엔드포인트 비밀 값 (어드민과 같게) |
| `CRON_SECRET` | 크론 호출 확인용 임의의 긴 문자열 |
| `NEXT_PUBLIC_SITE_URL` | 서버 배포의 운영 주소(예: Vercel 주소). 없으면 Vercel이 고른 운영 주소를 쓰는데, 주소가 여럿이면 짧은 옛 주소가 골라질 수 있어 지정합니다. |
| `MFG_DEMO_RESET` | 선택. `off`면 매일 크론이 데모 초기화를 하지 않고 기록 정리만 합니다(실제 서비스로 운영할 때). |
| `MFG_DEMO_DB` | 선택. `off`면 DB에 닿지 않을 때 서버 안 임시 데모 DB(PGlite)로 바꾸지 않고 오류로 안내합니다(두 앱 모두). 기본은 켜져 있어 Neon이 끊겨도 시드 데이터로 화면이 뜨고 "데모 DB" 안내가 보입니다(그동안 바꾼 내용은 그 서버 함수 안에서만 남음). |

## 2. 어드민 프로젝트 (서버 배포)

| 설정 | 값 |
|---|---|
| Root Directory | `apps/admin` |
| Framework | Next.js |
| 설정 파일 | `apps/admin/vercel.json` (1.11.0에서 지움, `v1.10.5`에서 되살림) |

환경 변수 (모두 Sensitive):

| 이름 | 값 |
|---|---|
| `DATABASE_URL` | 쇼핑몰과 같은 Neon DB (같은 Neon 연동을 어드민 프로젝트에도 연결) |
| `MFG_SHOP_URL` | 쇼핑몰 주소 (서버 배포의 쇼핑몰 주소) |
| `MFG_REVALIDATE_SECRET` | 쇼핑몰과 같은 값 |
| `MFG_ADMIN_SECRET` | 세션 서명용 임의의 긴 문자열 |
| `MFG_ADMIN_PASSWORD` | 선택. 비우면 공개 데모 비밀번호 `demo-admin` |

어드민은 `X-Robots-Tag: noindex` 헤더(`next.config.ts`)와 `robots` 메타로 검색에 노출하지 않습니다.

## 보안 헤더

서버 배포는 두 앱의 `next.config.ts`가 모든 응답에 붙이고, 정적 데모는 같은 값을 `_headers`로 붙입니다. `X-Powered-By`는 끕니다(`poweredByHeader: false`, Workers 정적 자산은 붙이지 않음).

| 헤더 | 값 | 막는 것 |
|---|---|---|
| `Content-Security-Policy` | `frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'` | 다른 사이트가 iframe으로 겹쳐 누르게 하는 클릭재킹, `<base>`·플러그인·다른 곳으로 보내는 폼 |
| `X-Frame-Options` | `DENY` | 클릭재킹(오래된 브라우저) |
| `X-Content-Type-Options` | `nosniff` | MIME 추측 |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | 다른 사이트로 전체 주소(쿼리) 유출 |
| `Permissions-Policy` | 카메라·마이크·위치 끔(`browsing-topics`는 Chrome이 모르는 기능으로 경고해 1.16.1에서 뺌) | 쓰지 않는 브라우저 기능 |

`script-src`까지 막는 전체 CSP는 넣지 않습니다. Next의 인라인 스크립트에 nonce가 필요해져 모든 화면이 요청마다 렌더링되기 때문입니다. HSTS는 Vercel이 붙이고, `*.workers.dev`는 HSTS 미리 등록(preload) 도메인입니다.

## DB 변경 승인과 마이그레이션

### 배포 전 승인

서버·DB(drizzle 스키마 `packages/db/src`, 마이그레이션 `packages/db/migrations`)를 바꾸는 PR은 배포 전 대표(유신) 승인 대상입니다. `main`에 병합하면 바로 배포되므로 **승인 전에는 병합하지 않습니다.** PR 본문에 바꾸는 테이블·열, 언제 적용되는지, 되돌리는 방법을 적습니다. 다음 일도 하기 전에 승인을 받습니다.

- 운영 DB에 직접 닿는 명령: 연결 문자열을 넣은 `pnpm --filter @mfg/db db:migrate`, Neon 복원·브랜치 바꾸기
- 테이블·열 삭제, 형식 바꾸기, 기존 값을 고치는 SQL처럼 데이터가 없어질 수 있는 마이그레이션

### 만들기와 적용

| 단계 | 명령·동작 | 자동/손 |
|---|---|---|
| 만들기 | `packages/db/src`의 스키마를 고친 뒤 `pnpm --filter @mfg/db db:generate`(→ `packages/db/migrations`), 결과를 커밋 | 손 |
| 로컬 적용 | 루트 `pnpm dev`·`pnpm start`가 로컬 PGlite에 적용 | 자동 |
| 지금 운영(정적 데모) | 운영 서버 DB가 없음. 배포본에 SQL이 함께 들어가고, 방문자가 열 때 브라우저 DB에 아직 없는 것만 차례로 적용(`packages/db/src/client.demo.ts`) | 자동(배포 뒤 처음 열 때) |
| 서버 배포(되돌렸을 때) | Vercel 빌드가 `packages/db/scripts/migrate.mjs`로 Neon에 적용(`DATABASE_URL_UNPOOLED`). 미리보기는 `MFG_MIGRATE_ON_PREVIEW=1`일 때만 | 자동(배포 빌드 중) |

적용 전 확인:

1. 만들어진 SQL을 직접 읽어 `drop`·형식 변경·기존 값 변경이 있는지 봅니다.
2. `pnpm --filter @mfg/db test`(PGlite에 처음부터 모두 적용)와 `pnpm check demo`(정적 데모 빌드·E2E)가 통과하는지 봅니다.
3. 이전 코드도 새 스키마에서 도는지 봅니다(열은 먼저 더하고, 안 쓰게 된 열은 다음 판에서 지움). 그래야 [이전 배포로 돌릴](#되돌리는-방법) 수 있습니다.
4. 서버 배포면 Neon에서 되돌아갈 시점을 정해 둡니다(지금 요금제의 복원 가능 기간은 확인 안 됨).

### 마이그레이션 되돌리기

되돌리는(down) 마이그레이션은 없습니다. **앞으로 고칩니다.**

1. 화면이 깨졌으면 먼저 [이전 배포로 돌립니다](#되돌리는-방법). 스키마는 그대로 남습니다.
2. 스키마를 바로잡는 새 마이그레이션을 만들어 승인받고 배포합니다.
3. 정적 데모에서 한 브라우저의 DB만 깨졌으면 그 사이트의 브라우저 데이터(IndexedDB `mfg-demo`)를 지우면 새로 만듭니다.
4. 서버 배포에서 데이터가 없어졌으면 Neon의 과거 시점 복원을 씁니다. 대표 승인 뒤에 하고, 이 저장소에는 DB 백업 스크립트가 없습니다.

### 규칙

- 이미 적용된 마이그레이션은 고치거나 지우지 않습니다. 고칠 내용은 새 마이그레이션으로 추가합니다.
- 운영 DB에 `drizzle-kit push`를 쓰지 않습니다.

## CI

`.github/workflows/ci.yml`이 `main` push와 PR마다 `pnpm check`의 단계를 작업으로 나눠 돌립니다: 정적 검사·단위 테스트 → 빌드 → E2E(앱마다 둘로 나눔)·번들 크기·Lighthouse, 그리고 정적 데모 빌드·E2E. 결과는 필수 검사 `check` 하나로 모으고, 문서(`docs/`, `*.md`)만 바뀌면 정적 검사만 합니다. 실패하면 결과물을 3일 남깁니다. 단계별 내용은 [개발 가이드의 테스트](DEVELOPMENT.md#테스트)에 있습니다.

`.github/workflows/gear-sync.yml`은 매일 03:40(KST) V 제품 목록을 받아 `vFeed.ts`를 고치고, 바뀌었으면 `sync/v-catalog`에서 CI 전체를 통과한 커밋을 `main`에 fast-forward로 올린 뒤 `deploy.yml`을 불러 정적 데모를 다시 올립니다(`GITHUB_TOKEN`으로 올린 커밋은 push 이벤트를 만들지 않기 때문. 서버 배포일 때는 Vercel이 그 커밋으로 운영 배포). 자세한 흐름은 [외부 연동의 V 연동](INTEGRATION.md#v-연동), Actions 탭에서 직접 실행할 수도 있습니다.

`.github/workflows/smoke.yml`은 운영 주소(기본은 Workers 주소)를 읽기 전용으로 검사합니다(`apps/shop/smoke`): 주요 화면 응답, DB 연결(시드 후기), sitemap·robots·OG 이미지, 크론 거절, 어드민 `noindex`, 두 앱의 보안 헤더. 정적 데모는 배포 뒤 Actions 탭에서 직접 실행하고, 서버 배포일 때는 Vercel이 운영 배포를 마치고 보내는 `repository_dispatch`(`vercel.deployment.success`, 프로젝트 Git 설정에서 저장소 이벤트를 켜 둠)로 돕니다.

## PR 미리보기 배포 (서버 배포)

Vercel의 하루 배포 한도를 아끼려고 PR 미리보기 배포를 껐습니다(`vercel.json`의 `git.deploymentEnabled`). `main`에 머지할 때만 운영으로 배포하고, PR에서는 CI 검사만 돕니다. 미리보기가 꼭 필요하면 그 브랜치를 `deploymentEnabled`에 잠시 넣습니다.
