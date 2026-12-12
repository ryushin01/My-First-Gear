# ADR-001: pnpm·Turborepo 모노레포, Next.js Cache Components, FSD, 콘텐츠는 코드·판매 정보는 DB

- 상태: 승인됨
- 작성일: 2026-11-16

## 배경

쇼핑몰과 어드민이 같은 상품 콘텐츠·DB·호환성 검사 로직을 써야 하고, 포트폴리오로서 DB·외부 서비스·`.env` 없이도 화면이 떠야 합니다(`docs/DEVELOPMENT.md`의 데이터 흐름).

## 검토한 대안

1. 앱마다 저장소를 나누고 상품 데이터를 DB에 모두 두는 방식
2. 한 앱(쇼핑몰 + 어드민)에 모두 넣는 방식
3. 모노레포(`apps/shop`, `apps/admin`, `packages/*`)로 두 앱을 나누고 공용 로직을 패키지로 두는 방식

## 결정

3번. pnpm 워크스페이스 + Turborepo 모노레포로 구성합니다.

- 쇼핑몰·어드민은 Next.js 16 App Router이고 쇼핑몰은 Cache Components(`"use cache"`, 태그 `merch`·`community:*`)로 판매 정보를 캐시합니다. 어드민은 요청마다 DB를 읽습니다
- 두 앱은 Feature-Sliced Design v2.1(`_app`·`_pages`·widgets·features·entities·shared)이고 Steiger가 `pnpm lint`에서 검사합니다. Next의 `app/` 라우트는 `_pages`를 다시 내보내기만 합니다
- 상품 설명·사양·그림·호환 정보는 코드(`packages/catalog`, `packages/gear-art`)에, 어드민이 바꾸는 가격·재고·노출만 DB(`product_merch`)에 둡니다. DB에 닿지 않으면 코드의 기본값과 서버 안 임시 데모 DB(PGlite)로 대신합니다

## 이유

- 두 앱이 카탈로그·DB 스키마·호환성 검사·훅을 한 곳에서 공유합니다
- 콘텐츠가 코드에 있어 DB·인터넷이 없어도 화면이 비지 않고, 판매 정보만 DB로 두어 어드민 변경이 쇼핑몰 캐시 갱신(`/api/revalidate`)으로 반영됩니다
- DB는 운영(Neon)과 로컬·테스트(PGlite)가 같은 스키마·마이그레이션(Drizzle)을 씁니다

## 결과와 주의

- `pnpm check`(`scripts/check.mjs`)가 CI와 같은 검사를 한 번에 돌립니다
- Cache Components는 숨긴 화면이 DOM에 남아 고정 `id`를 쓰지 못하고(`useId` 사용), E2E 선택자도 보이는 요소만 고릅니다
- 이미 적용된 마이그레이션은 고치지 않고 새 파일로 더합니다
