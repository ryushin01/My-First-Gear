# 운영 런북

## 확인할 곳

- 운영(1.11.0부터 Cloudflare Workers(정적 자산) 정적 데모, 브라우저 DB): 쇼핑몰 https://my-first-gear-ryushin01.ryushin01.workers.dev/ · 어드민 https://my-first-gear-admin-ryushin01.ryushin01.workers.dev/
- 배포: Cloudflare Worker(정적 자산만) `my-first-gear-ryushin01`·`my-first-gear-admin-ryushin01`(앱 폴더에서 `npx wrangler deployments list`). 서버 배포로 되돌리면 Vercel 팀 `ryushin0s-projects`의 두 프로젝트([배포](DEPLOYMENT.md#되돌리는-방법-서버-배포로))
- 오류 수집: Sentry(`NEXT_PUBLIC_SENTRY_DSN`을 설정한 배포의 브라우저 오류만). 서버 배포의 서버 오류는 Vercel 함수 로그
- DB: 정적 데모는 방문한 브라우저 안(PGlite, IndexedDB `mfg-demo`), 서버 배포는 Neon 콘솔
- 배포 뒤 점검: `.github/workflows/smoke.yml`(운영 읽기 전용 스모크, `apps/shop/smoke`, 기본 대상은 Workers 주소)을 Actions에서 실행

## 심각도

| 등급  | 정의                                        | 목표        | 예시                                              |
| ----- | ------------------------------------------- | ----------- | ------------------------------------------------- |
| SEV-1 | 쇼핑몰이나 어드민이 열리지 않음             | 즉시        | 배포 뒤 5xx·빈 화면, 마이그레이션 실패            |
| SEV-2 | 주요 기능 일부 오류, 우회 가능              | 1시간       | 주문 실패, 로그인 실패, 캐시가 갱신되지 않음      |
| SEV-3 | 사소한 화면 깨짐                            | 다음 릴리스 | 특정 화면 너비의 정렬 어긋남                      |

## 대응 절차

1. 두 주소가 200인지, 최근 배포 시각과 발생 시각이 맞는지 확인
2. 배포 직후 문제면 수정보다 롤백이 먼저입니다([순서와 명령](DEPLOYMENT.md#되돌리는-방법)): 앱 폴더에서 `npx wrangler rollback`(또는 대시보드 Workers의 Deployments에서 직전 버전으로)(서버 배포면 Vercel의 **Instant Rollback**). 코드는 문제 커밋을 `git revert`한 PR로 되돌립니다(`main`에 직접 푸시하지 않음, V 동기화 워크플로 예외)
3. 마이그레이션이 원인이면 적용된 파일을 고치지 않고 새 마이그레이션으로 바로잡습니다(운영 DB에 `drizzle-kit push` 금지, [되돌리기](DEPLOYMENT.md#마이그레이션-되돌리기))
4. 로컬에서 재현하고, 고치기 전에 실패하는 테스트를 넣습니다

## 자주 겪는 상황

- **정적 데모 화면이 "불러오는 중"에서 멈추거나 데이터가 이상함**: 브라우저 데모 DB(IndexedDB)가 깨졌을 수 있습니다. 화면 위 "데모 데이터 처음 상태로"를 누르거나, 브라우저의 사이트 데이터를 지우면 다시 만듭니다(처음 열 때 몇 초 걸림)
- **화면에 "데모 DB" 안내(서버 배포)**: 설정한 DB에 닿지 않아 서버 안 임시 데모 DB(시드, PGlite)를 쓰는 중입니다. Neon 상태와 `DATABASE_URL`을 확인합니다. 그동안 바꾼 내용은 그 서버 함수 안에서만 남습니다. `MFG_DEMO_DB=off`면 오류로 안내합니다
- **어드민에서 바꾼 가격·재고가 쇼핑몰에 안 보임**: 어드민이 쇼핑몰 `/api/revalidate`를 부르지 못한 경우입니다. 두 프로젝트의 `MFG_REVALIDATE_SECRET`이 같은지, 어드민의 `MFG_SHOP_URL`이 맞는지 확인합니다(쇼핑몰은 1분 ISR이라 곧 반영되기도 함)
- **크론이 401/503**: `CRON_SECRET` 설정을 확인합니다. 503은 DB 연결이 없는 경우입니다. 실제 서비스로 운영하면 `MFG_DEMO_RESET=off`로 데모 초기화를 끕니다
- **로그인 반복 실패로 막힘**: 시도 제한(10분 창)입니다. 기다리면 풀립니다
- **V 카탈로그 동기화 실패**: `gear-sync.yml` 실행 로그를 봅니다. V 주소가 응답하지 않으면 다음 날 다시 돌고 저장소의 `vFeed.ts`로 동작합니다
- **Vercel 배포 한도(하루 100회, 계정 전체, 서버 배포일 때)**: 병합·릴리스까지만 하고 다음 날 Vercel API로 다시 겁니다
- **시각 회귀 실패**: 기준 이미지는 Linux CI 결과입니다. 의도한 변경이면 CI 실패 결과물(`e2e-*`)의 새 이미지로 바꿔 커밋합니다

## 사후 분석

SEV-1·2는 복구 뒤 48시간 안에 발생·복구 시각, 근본 원인, 재발 방지(테스트·린트·CI 보강)를 PR 본문과 `CHANGELOG.md`에 남깁니다.
