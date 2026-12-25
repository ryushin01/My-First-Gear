# 아키텍처

결정 배경은 `docs/adr/001-fsd-cache-components-monorepo.md`, 코드 구조·데이터 흐름의 자세한 설명은 `docs/DEVELOPMENT.md`, 디자인은 `docs/DESIGN_SYSTEM.md`, 흐름별 그림은 `docs/sequence-diagrams.md`, 배포는 `docs/DEPLOYMENT.md`에 있습니다.

## 구성

| 위치                | 역할                                                                                  |
| ------------------- | ------------------------------------------------------------------------------------- |
| `apps/shop`         | 쇼핑몰(Next.js 16 Cache Components, UnoCSS `presetWind4`). 운영은 Cloudflare Workers(정적 자산) 정적 데모 |
| `apps/admin`        | 어드민(Next.js 16, Bulma 1 + 자체 테마 `admin.css`), 요청마다 DB를 읽는 동적 화면      |
| `packages/catalog`  | 상품·카테고리 콘텐츠, 정렬·필터 쿼리, PC 호환성 검사, 조립 서비스 요금, V 피드·RSS     |
| `packages/db`       | Drizzle 스키마·마이그레이션·쿼리, 로컬 DB(PGlite) 실행 스크립트, 데모 DB               |
| `packages/gear-art` | 상품 SVG 그림(그림 코드는 `@mfg/gear-art/server` 서버 전용)과 사진 그림의 구도 등록부   |
| `packages/hooks`    | 중복 제출 잠금(`useSubmitLock`, `useActionFormLock`)과 `callAction`                    |

## 요청 흐름

```
브라우저 ──▶ apps/shop (RSC, "use cache" 태그 merch / community:*) ──▶ packages/db ──▶ Neon Postgres
                 ▲                                                                      (닿지 않으면 서버 안 PGlite 데모 DB)
                 │ POST /api/revalidate (x-revalidate-secret)
브라우저 ──▶ apps/admin (서버 액션) ──────────────────────────────────▶ 같은 DB
```

- 상품 콘텐츠는 코드, 판매 정보(가격·정가·재고·추천·노출)는 `product_merch` 테이블입니다. 쇼핑몰은 `getCatalog()`로 둘을 합쳐 읽고 DB가 없으면 코드의 기본값을 씁니다
- 주문·상담·후기·찜 같은 변경은 서버 액션이 처리하고, 어드민이 판매 정보를 바꾸면 쇼핑몰 캐시를 `/api/revalidate`로 비웁니다
- 장바구니·PC 견적은 브라우저 `localStorage`, 회원은 서버(`member_states`)와 합칩니다

## 코드 구조

두 앱 모두 FSD v2.1(`_app → _pages → widgets → features → entities → shared`). 같은 계층의 교차 가져오기는 `@x` 공개 API로만 하고, 서버 전용 코드는 `index.server.ts`로 내보냅니다.

## 운영 구성

- 1.11.0부터 운영은 Cloudflare Workers(정적 자산) 정적 데모 두 프로젝트입니다. `MFG_STATIC_DEMO=1` 빌드(`scripts/static-demo/`)가 `output: "export"`로 정적 파일을 만들고, 서버 액션·서버 컴포넌트 본문을 브라우저에서 돌립니다(DB는 브라우저 PGlite). 서버 코드는 그대로이고 `*.demo.ts(x)`가 FSD 공개 API 뒤에서 바꿔 끼워집니다
  ```
  브라우저 ──▶ Workers 정적 자산(HTML·JS, _headers) ──▶ 같은 서버 액션·질의 함수(브라우저에서) ──▶ 브라우저 PGlite(IndexedDB, 앱마다 따로)
  ```
- 서버 배포(되돌릴 때): Vercel 프로젝트 둘(쇼핑몰·어드민), Neon DB 하나, `main`만 배포(`v1.10.5`의 `vercel.json`), Vercel Cron이 매일 04:00(KST) `/api/cron/reset-demo`로 만료 기록 정리와 데모 초기화
- GitHub Actions: `ci.yml`(검사, 정적 데모 빌드·E2E 포함), `deploy.yml`(`main` 병합 때 정적 데모를 Cloudflare Workers로 배포, 동기화 워크플로도 부름), `gear-sync.yml`(매일 V 카탈로그 동기화), `smoke.yml`(운영 읽기 전용 스모크, 직접 실행)

## 외부 연동

[V](https://github.com/ryushin01/V) 제품 피드, Neon, Sentry(DSN이 있을 때만). 자세한 내용은 `docs/INTEGRATION.md`.
