# 외부 연동

없거나 닿지 않아도 화면이 떠야 합니다(`.env`·인터넷 없이 실행, `docs/DEVELOPMENT.md`의 로컬 개발). 비밀값은 이름만 적습니다.

| 연동                        | 용도                                                                       | 설정                                                         | 없을 때                                                                       |
| --------------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------ | ----------------------------------------------------------------------------- |
| V(`v-setup-planner`)         | 데스크·게이밍 셋업 배치도와 제품 목록을 주고받음                           | 없음(공개 JSON)                                              | 저장소에 든 `vFeed.ts`(생성 파일)로 동작                                      |
| Neon(Postgres)               | 운영 DB(Vercel Marketplace 연동)                                           | `DATABASE_URL`, `DATABASE_URL_UNPOOLED`(마이그레이션용), `MFG_DATABASE_URL` | 비우거나 닿지 않으면 서버 안 임시 데모 DB(PGlite). `MFG_DEMO_DB=off`면 오류 안내 |
| Vercel(서버 배포·Cron)       | 서버 배포로 되돌릴 때 배포, 매일 04:00(KST) 데모 초기화 크론                | `CRON_SECRET`                                                | 로컬에서는 크론 없음                                                          |
| Cloudflare Workers(정적 자산)             | 운영 정적 데모 두 프로젝트(1.11.0부터, `main` 병합 때 `deploy.yml`)                  | 저장소 시크릿 `CLOUDFLARE_API_TOKEN`·`CLOUDFLARE_ACCOUNT_ID` | 로컬은 `scripts/static-demo/serve.mjs`                                        |
| Sentry                       | 브라우저 오류·나쁜 Web Vitals 수집(쇼핑몰)                                  | `NEXT_PUBLIC_SENTRY_DSN`                                     | 번들에 넣지 않음                                                              |
| Auth.js                      | 쇼핑몰 회원 로그인(Credentials + Drizzle 어댑터)                           | `MFG_SESSION_SECRET`                                         | 로컬은 로컬 전용 값                                                           |

## V 연동

- 매일 03:40(KST) `.github/workflows/gear-sync.yml`이 V의 `https://v-ryushin01.pages.dev/feed/gear.json`을 받아 `packages/catalog/src/sync/vFeed.ts`를 고칩니다. 바뀌었으면 타입 검사와 카탈로그·DB 시험 뒤 ryushin01 이름으로 `sync/v-catalog`에 커밋하고, CI 전체(`ci.yml`)를 통과하면 필수 검사 `check`의 성공 상태를 남겨 그 커밋을 `main`에 fast-forward로 올리고(그 사이 `main`이 바뀌었으면 멈추고 다음 날 다시 만듦), `deploy.yml`을 불러 정적 데모를 다시 올립니다
- 쇼핑몰은 자기 제품을 `/feed/gear.json`으로 내보냅니다(`shopFeed()`, 정적 생성. 운영 주소 https://my-first-gear-ryushin01.ryushin01.workers.dev/feed/gear.json, V는 `SHOP_FEED_URL`로 받음). 슬러그나 별칭 표(`packages/catalog/src/sync/aliases.ts`)로 이미 파는 제품을 뺀 나머지만 상품으로 만듭니다(`productsFromV`)

## 어드민 → 쇼핑몰 캐시 갱신

어드민 서버 액션이 쇼핑몰 `POST /api/revalidate`(헤더 `x-revalidate-secret`)를 부릅니다(`apps/admin/src/shared/api/shop.ts`). 주소는 `MFG_SHOP_URL`, 비밀은 두 앱이 같은 `MFG_REVALIDATE_SECRET`입니다.

## RSS·공유

`/feed.xml`(RSS 2.0)은 신상품과 `CHANGELOG.md`의 업데이트 소식을 냅니다. 공유 주소(`/share/build`, `/share/setup`)와 OG 이미지(`/api/og/build`, `/api/og/setup`)는 메신저 미리보기용입니다.
