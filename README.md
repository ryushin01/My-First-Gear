# My First Gear

[![CI](https://github.com/ryushin01/My-First-Gear/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/ryushin01/My-First-Gear/actions/workflows/ci.yml)
![version](https://img.shields.io/badge/version-1.16.2-ff3131)
![coverage](https://img.shields.io/badge/%EB%A1%9C%EC%A7%81%20%EC%BB%A4%EB%B2%84%EB%A6%AC%EC%A7%80-80%25%2B-2e7d32)

컴퓨터 부품과 데스크 셋업(의자·책상·모니터암·조명)부터 오디오, 악기, 전자제품, 게임기, 자전거, 자동차, 시계, 캠핑까지 **첫 장비를 고르는 기어 숍**입니다. 부품을 골라 PC 견적을 내면 호환성을 바로 확인하고, 조립까지 맡길 수 있습니다. 데스크·게이밍 셋업 배치도 [V](https://github.com/ryushin01/V)와 제품 목록을 매일 주고받아, 서로에게 없는 제품을 자동으로 채웁니다.

**[쇼핑몰 바로 보기](https://my-first-gear-ryushin01.ryushin01.workers.dev/)** · **[어드민](https://my-first-gear-admin-ryushin01.ryushin01.workers.dev/)** (비밀번호 `demo-admin`, "데모로 둘러보기" 버튼으로도 들어감) · 데모 회원 `demo@myfirstgear.dev` / `demo1234`(로그인 화면의 "데모 회원으로 둘러보기" 버튼으로도 들어감)

> **프로젝트 상태:** 실제로 판매하지 않는 **포트폴리오 프로젝트**입니다. 상품명은 실제 모델명이지만 가격, 재고, 평점, 주문은 모두 가상 데이터이고, 결제는 모의 결제입니다. 상품 이미지는 실제 제품을 보고 로고 없이 직접 그린 SVG와, 일부 상품(49개)의 생성 사진(배경을 지운 투명 WebP)을 함께 씁니다.

## 목차

- [핵심 화면](#핵심-화면)
- [주요 기능](#주요-기능)
- [기술 스택](#기술-스택)
- [시작하기](#시작하기)
- [프로젝트 구조](#프로젝트-구조)
- [문서](#문서)
- [웹 폰트](#웹-폰트)
- [출처](#출처)

## 핵심 화면

| 홈 (상품 캐러셀) | 게이밍 모니터 존 |
|---|---|
| ![네 모서리에 조준선을 단 검은 화면, 십자 격자 위로 AMD 라이젠 7 9800X3D 신호 카드가 가운데 놓이고 양옆에 로지텍 마우스, KEF 스피커, 그래픽카드, 안텍 토크 카드가 비스듬히 보이는 캐러셀](docs/images/shop-home.jpg) | ![은하 그림이 뜬 49인치 곡면 오디세이 OLED G9, 같은 모델의 사진, LG 32인치, ASUS 27인치 모니터 그림이 어두운 배경 위에 놓인 상품 카드 네 장](docs/images/shop-monitors.jpg) |

| PC 견적 | 예산별 빠른 견적 |
|---|---|
| ![CPU부터 쿨러까지 8칸을 채운 견적과 예상 소비 전력, 조립 서비스 선택, 호환성 확인 완료 문구](docs/images/shop-build.jpg) | ![200만 원 이하 게임용으로 고른 예산과 용도, 추천된 부품 목록과 총액](docs/images/shop-quick-build.jpg) |

| 상품 상세 | 상품 비교 |
|---|---|
| ![대괄호 라벨, 큰 세리프 상품명, 십자 격자 위 조준선 틀 속 은하 그림이 뜬 곡면 오디세이 OLED G9 그림과 사양 표](docs/images/shop-detail.jpg) | ![게이밍 모니터 세 대의 가격, 평점, 크기, 해상도, 패널, 주사율을 나란히 놓은 비교 표](docs/images/shop-compare.jpg) |

| 마이페이지 | 상품 후기·Q&A |
|---|---|
| ![김기어님의 채널 화면: 회원 주문 내역과 주문 취소 버튼, 저장한 PC 견적과 불러오기·삭제 버튼](docs/images/shop-my.jpg) | ![안텍 토크 사양 표 아래, 별점과 가린 작성자 이름이 붙은 후기와 그래픽카드 450mm까지 들어간다는 답변이 달린 상품 질문, 후기·질문 입력 칸](docs/images/shop-community.jpg) |

| 어드민 대시보드 (Bulma) | 어드민 판매 정보 |
|---|---|
| ![점 격자 바탕에 왼쪽 세로 메뉴, 둘레에 CLICK HERE 글자가 도는 원, 파란 면 위 번호 붙은 주문·매출·조립 중·상담·문의 수치와 재고 부족 목록](docs/images/admin-dashboard.jpg) | ![그래픽카드 상품의 판매가, 정가, 재고, 추천, 노출을 표에서 바로 고치는 화면](docs/images/admin-products.jpg) |

| 홈 조립 장면 (스크롤 고정) | 모바일 조립 장면 |
|---|---|
| ![화면을 고정한 채 스크롤하면 메인보드, i9 CPU, DDR5 메모리 네 개, NVMe SSD 세 개와 M.2 방열판, 위 판을 따라 기운 360mm 수랭 쿨러, 세로 장착 RTX 3090, 1200W 파워가 차례로 날아와 앞으로 기운 흰색 안텍 토크 케이스 안에 조립된 모습과 네 단계 설명](docs/images/shop-assembly.jpg) | <img src="docs/images/mobile-assembly.jpg" alt="모바일 화면 속 '흩어진 부품이 한 대의 PC가 되기까지' 제목과 그래픽카드·파워 단계 설명, 조립이 끝난 흰색 안텍 토크 케이스" width="240"> |

| 모바일 홈 | 어드민 문의 답변 |
|---|---|
| <img src="docs/images/mobile-home.jpg" alt="모바일 화면 속 CPU 신호 카드 캐러셀, 넘김 버튼, 시계와 흑백·효과 토글이 한 줄에 놓인 상태 표시줄" width="240"> | ![1:1 문의와 상품 Q&A를 답변 대기 건수와 함께 보여 주고 답변을 입력하는 화면](docs/images/admin-inquiries.jpg) |

### 공개 데모

**공개 데모는 브라우저 데모입니다(1.11.0부터).** Cloudflare Workers(정적 자산)에 정적 파일로 올라가 서버 없이, 방문한 브라우저 안의 데모 DB(PGlite, IndexedDB)에서 회원 가입·로그인, 주문·조회·취소, 후기·질문, 찜, 어드민 주문 처리·판매 정보 변경이 모두 동작합니다. 바꾼 내용은 그 브라우저에만 남고, 화면 위 **데모 데이터 처음 상태로** 버튼으로 되돌립니다. 쇼핑몰과 어드민은 데이터를 나누지 않으며(어드민에는 처리해 볼 시작 주문이 있음), 견적·셋업 공유 미리보기 이미지는 서버가 필요해 빠집니다. 서버 배포(Next 서버 + Postgres)는 그대로 남아 있습니다([배포](docs/deploy.md)).

## 주요 기능

**쇼핑몰** (`apps/shop`, UnoCSS)

| 메뉴 | 내용 |
|---|---|
| 홈 | 네 모서리 조준선과 십자 격자의 HUD 화면, ← → 키로 넘기는 상품 캐러셀, 스크롤하면 부품이 케이스 안으로 모이는 조립 장면(화면 고정, CSS 스크롤 타임라인), 게이밍 모니터 존, 35개 카테고리 채널 목록 |
| 기어·검색 | 카테고리 목록(48개씩 더 보기), 필터·정렬(주소에 유지), 검색(카테고리 별칭·영문 이름 포함), 브랜드·상품명 영어 병기, 상품 비교(최대 4개), 최근 본 상품, 상품별 공유 이미지·구조화 데이터 |
| V 연동 | 상품 420개 중 151개는 V 배치도의 실제 모델에서 가져온 상품(놓는 자리·소비 전력 사양). V에도 있는 상품은 V로 이어 주는 링크. 쇼핑몰 상품 목록을 `/feed/gear.json`으로 공개하고 V 목록은 매일 동기화 |
| RSS 피드 | 신상품과 업데이트 소식을 `/feed.xml`(RSS 2.0)로 공개. 출시일이 있는 상품을 최신순 20건과 변경 기록(`CHANGELOG.md`) 최신 10건을 합쳐 30건까지, 항목마다 제목·주소·guid·발행일·설명을 담고 모든 쇼핑몰 화면의 `<head>`에 자동 발견 링크가 있음. 빌드할 때 정적으로 만들어 인터넷 없이도 빌드·제공됨 |
| PC 견적·조립 | 부품 8칸 선택, 소켓·메모리·보드 크기·그래픽카드 길이·두께·전원 커넥터·쿨러 높이·파워 용량 검사, 예산·용도별 빠른 견적, 견적 주소 공유(메신저 미리보기에 구성 이미지)·되돌리기, 조립 옵션 |
| 데스크 셋업 | 책상·의자·모니터·모니터암·조명 등 9칸 선택, 모니터암 크기·무게와 책상 폭 검사, 주소 공유(메신저 미리보기에 셋업 이미지), 한 번에 담기 |
| 주문·상담 | 장바구니(담긴 부품 호환성 재검사), 모의 결제(서버에서 금액·재고 재계산), 주문 취소, 배송 단계, 비회원 조회, 고가 상품 상담 |
| 회원 | 가입·로그인(Auth.js, 데모 `demo@myfirstgear.dev` / `demo1234` 또는 "데모 회원으로 둘러보기" 버튼, 시도 제한), 후기·Q&A·찜, 재입고 알림(입고되면 머리글에 알림), 기기 간 장바구니·견적 동기화, 마이페이지 |

**어드민** (`apps/admin`, Bulma)

| 메뉴 | 내용 |
|---|---|
| 대시보드 | 최근 주문, 매출, 조립 중, 새 상담 건수, 재고 부족 상품 |
| 상품 판매 정보 | 가격·정가·재고·추천·노출 수정 → 쇼핑몰 캐시 즉시 갱신, 재입고 알림 신청 수 |
| 주문·상담·문의 | 주문 상태 변경과 이력, 상담 처리, 1:1 문의와 상품 Q&A 답변(쇼핑몰에 바로 반영), 회원 목록 |

서버 배포에서는 쇼핑몰에서 들어온 주문·상담·문의가 어드민에, 어드민에서 바꾼 가격·재고와 답변이 쇼핑몰에 바로 반영되고, 데모 데이터는 매일 새벽 처음 상태로 돌아갑니다(공개 브라우저 데모는 앱마다 따로). KWCAG 2.2 33개 항목은 [접근성 점검표](docs/accessibility.md)에 정리했습니다.

## 기술 스택

![Next.js, React, TypeScript, PostgreSQL, pnpm, Vitest, Cloudflare](https://skillicons.dev/icons?i=nextjs,react,ts,postgres,pnpm,vitest,cloudflare)

| 구분 | 사용 기술 |
|---|---|
| 프레임워크 | Next.js 16 (App Router, Cache Components), React 19, TypeScript |
| 구조 | pnpm 워크스페이스 + Turborepo 모노레포, Feature-Sliced Design v2.1 (steiger 검사) |
| 스타일 | 쇼핑몰 UnoCSS (`presetWind4`), 어드민 Bulma 1 |
| 데이터 | PostgreSQL (Neon 싱가포르, 로컬·테스트는 PGlite), Drizzle ORM, 서버 액션, `next/og` 공유 이미지 |
| 인증 | Auth.js v5 (`next-auth`, Credentials 공급자 + `@auth/drizzle-adapter`, JWT 세션을 DB 세션 행으로 즉시 무효화), zod 입력 검증 |
| 품질 | ESLint, Steiger, Vitest + Testing Library(컴포넌트·접근성(axe)·호환성·로컬 Postgres 통합 테스트), Playwright E2E(데스크톱·모바일, axe, 조작 크기·중복 id·더블 클릭 검사), eslint-plugin-jsx-a11y, size-limit, Lighthouse CI, Vitest 커버리지(v8), Playwright 시각 회귀 |
| 모니터링 | Sentry(쇼핑몰, DSN이 있을 때만), web-vitals |
| 배포 | Cloudflare Workers(정적 자산) (쇼핑몰·어드민 정적 데모, 브라우저 PGlite), 서버 배포는 Vercel(두 프로젝트, 싱가포르 함수, Cron)로 되돌릴 수 있음, GitHub Actions (CI, 운영 스모크 테스트) |

## 시작하기

Node.js 24(`.nvmrc`)와 pnpm 12가 필요합니다.

```bash
nvm use
corepack enable pnpm
pnpm install
pnpm dev     # 로컬 Postgres(PGlite) 하나 + 쇼핑몰 http://localhost:3000 + 어드민 http://localhost:3001 (비밀번호 demo-admin)
```

`.env` 없이 `pnpm dev`, `pnpm build` → `pnpm start`가 바로 시드 데이터(상품·데모 회원)로 돕니다. DB 연결 문자열이 없으면 로컬 Postgres(PGlite, `apps/shop/.local-db`)를 띄워 두 앱이 같은 DB를 쓰고, 어드민에서 바꾼 가격·노출이 쇼핑몰에 바로 반영됩니다. 상품 그림(SVG·WebP)·글꼴·카탈로그는 저장소와 설치한 패키지 안에 있어 빌드와 화면 모두 인터넷이 필요 없습니다(`apps/admin/e2e/offline.spec.ts`가 localhost 밖 요청을 막고 확인). 인터넷이 필요한 것은 처음 설치(`pnpm install`)뿐입니다.

### 오프라인·로컬 데모

API·DB·외부 서비스가 끊겨도 화면이 비지 않게 만들었습니다.

| 상황 | 동작 |
|---|---|
| `.env`가 없음(DB 연결 문자열 없음) | 앱 서버 안에 임시 데모 DB(PGlite, 시드 상품·데모 회원)를 띄워 회원·주문·상담·어드민이 그대로 됩니다. 화면 위에 "데모 DB로 보고 있습니다" 안내가 보이고, 바꾼 내용은 서버를 다시 켜면 처음 상태로 돌아갑니다. 앱마다 따로 띄우면 두 앱의 데모 DB는 서로 다릅니다(같은 DB가 필요하면 루트 `pnpm dev`·`pnpm start`) |
| 설정한 DB에 닿지 않음 | 접속 오류(연결 거부·시간 초과 등)면 30초 동안 같은 데모 DB로 바꿔 쓰고 다시 접속해 봅니다. 화면에 같은 안내가 보입니다 |
| 로그인 | 쇼핑몰은 "데모 회원으로 둘러보기", 어드민은 데모 비밀번호를 쓰는 동안 "데모로 둘러보기" 버튼으로 바로 들어갑니다 |
| 인터넷이 끊긴 브라우저 | 한 번 본 화면과 정적 파일은 서비스 워커(`public/sw.js`, 프로덕션 빌드에서만)가 기기에 담아 두어 다시 열리고, 화면 위에 "인터넷 연결이 끊겼습니다" 안내(`role="status"`)가 보입니다. 본 적 없는 화면은 오프라인 안내 화면과 홈 링크를 보여 줍니다 |
| 빌드 | 글꼴·그림·카탈로그가 모두 로컬이라 인터넷 없이 됩니다 |

| `.env` 없이 띄운 쇼핑몰 (데모 DB 안내) | 인터넷이 끊긴 뒤 다시 연 화면 | `.env` 없이 띄운 어드민 (데모로 둘러보기) |
|---|---|---|
| ![화면 맨 위에 데모 DB로 보고 있다는 점선 안내 줄이 있는 쇼핑몰 로그인 화면](docs/images/offline-shop-demo-db.jpg) | ![맨 위에 인터넷 연결이 끊겼다는 안내 줄이 있고 기기에 담아 둔 그래픽카드 목록이 그대로 보이는 화면](docs/images/offline-shop-revisit.jpg) | ![데모 DB 안내 줄 아래 비밀번호 칸과 데모 비밀번호 안내, 데모로 둘러보기 버튼이 있는 어드민 로그인 화면](docs/images/offline-admin-demo-login.jpg) |

`MFG_DEMO_DB=off`로 데모 DB를 끄면 원래처럼 DB가 없을 때 "서버에 연결할 수 없습니다"로 안내합니다. E2E가 `.env` 없이 띄운 서버(`e2e/no-env.spec.ts`)와 브라우저 연결 끊김(`e2e/offline-revisit.spec.ts`)을 검사합니다.

| 명령 | 설명 |
|---|---|
| `pnpm dev` / `pnpm start` | 로컬 DB + 쇼핑몰·어드민 개발 서버 / 프로덕션 빌드 실행 (DB 연결 문자열이 있으면 그 DB) |
| `pnpm --filter shop dev:db` / `pnpm --filter admin dev:db` | 앱 하나만 로컬 DB로 띄우기 |
| `pnpm build` | 두 앱 프로덕션 빌드 |
| `pnpm lint` / `typecheck` | ESLint + FSD 검사 / 타입 검사 |
| `pnpm format` / `format:check` | Prettier로 서식 맞추기 / 서식 검사(CI) |
| `pnpm check` | CI와 같은 검사 전부: 형식·린트·타입·단위 테스트(커버리지 기준) → 빌드 → E2E(시각 회귀 포함) → 번들 크기·Lighthouse. `pnpm check static`·`build`·`e2e`·`budget`으로 단계만 |
| `pnpm test` | 컴포넌트·접근성·호환성·DB 통합 테스트와 커버리지(로직 계층 80% 이상) |
| `pnpm test:e2e` | 프로덕션 빌드를 로컬 DB로 띄워 쇼핑몰·어드민 E2E |
| `pnpm --filter shop size` / `lhci` | 쇼핑몰 번들 크기 / Lighthouse 기준 검사(빈 포트, 결과는 `.lighthouseci/`에 파일로) (먼저 `build` 필요) |
| `pnpm --filter admin size` | 어드민 번들 크기 |
| `pnpm --filter shop analyze` / `admin analyze` | 앱별 번들 분석 화면(Turbopack `next analyze`, 빌드 결과물은 만들지 않음) |
| `pnpm --filter shop test:smoke` | 운영 주소 스모크 테스트 (읽기 전용) |
| `pnpm build:demo` / `pnpm deploy:demo` | 정적 데모(Cloudflare Workers(정적 자산)) 빌드 / 배포(`main` 병합 때 자동, 손으로 할 때는 `wrangler login` 필요) |
| `pnpm --filter shop test:e2e:demo` / `admin test:e2e:demo` | 정적 데모 E2E (먼저 `build:demo`) |
| `pnpm photos` | `gear-photos/<slug>/`에 넣은 상품 사진을 투명 WebP로 바꾸고 사진 목록을 다시 만들기([상품 사진 바꾸기](#상품-사진-바꾸기)) |
| `pnpm --filter admin screenshots` | README 화면 다시 찍기 (먼저 `build`, 임시 DB에 가상 주문·견적·문의를 만들어 찍음. 오프라인 화면 3장은 `.env` 없이 띄운 서버와 연결을 끊은 브라우저로 찍음) |

### 상품 사진 바꾸기

상품 그림은 사진이 있으면 사진, 없으면 코드로 그린 SVG입니다. 사진은 폴더에 파일을 넣고 명령 하나만 돌리면 바뀌고, 코드는 고치지 않습니다.

1. [`gear-photos/폴더이름.csv`](gear-photos/폴더이름.csv)(엑셀에서 열림)에서 상품의 폴더 이름(slug)을 찾습니다. 예: 허먼밀러 뉴 에어론 → `herman-miller-aeron`
2. `gear-photos/<slug>/`에 `1.png`, `2.png`, `3.png`…를 넣습니다(png·jpg·webp, 1번이 대표). 어두운 화면에 올라가므로 바탕이 투명한 PNG가 좋습니다(배경은 자동으로 지워지지 않음)
3. `pnpm photos`를 실행합니다. 투명 WebP(`apps/shop/public/art/`)와 사진 목록이 만들어집니다
4. 원본·결과 파일·목록을 함께 커밋합니다. 넣고 `pnpm photos`를 안 돌리면 단위 테스트가 알려 줍니다

폴더를 지우고 `pnpm photos`를 다시 돌리면 SVG로 돌아갑니다. 자세한 것은 [제품 그림 구도 추가하는 법](docs/art-views.md#사진-그림)에 있습니다.

## 프로젝트 구조

```
apps/
├─ shop/            쇼핑몰 (UnoCSS)
│  ├─ app/          Next 라우트 (src/_pages를 다시 내보내기만)
│  ├─ src/          FSD: _app, _pages, widgets, features, entities, shared (컴포넌트 옆에 *.test.tsx)
│  └─ e2e-demo/     정적 데모(브라우저 DB) E2E
└─ admin/           어드민 (Bulma), proxy.dynamic.ts 로그인 보호(서버 배포)
gear-photos/        상품 사진 원본(<slug>/1.png…)과 폴더 이름 표(폴더이름.csv). pnpm photos가 읽음
scripts/static-demo/  정적 데모 빌드(Cloudflare Workers(정적 자산)): 서버 코드를 브라우저용으로 바꿔 끼우는 설정·대역 모듈, 로컬 정적 서버
packages/
├─ catalog/         상품·카테고리·호환성 검사·데스크 셋업 조합·검색·예산 추천, V 피드 동기화(src/sync) (순수 TS)
├─ gear-art/        실제 제품을 보고 그린 상품 SVG, 사진 그림의 구도 등록부, 종류별 선 그림 35종
├─ hooks/           쇼핑몰·어드민이 함께 쓰는 React 훅(중복 제출 잠금)과 서버 액션 호출 도우미
└─ db/              Drizzle 스키마·쿼리·마이그레이션, 로컬 DB(PGlite) 실행 스크립트
```

## 문서

| 문서 | 내용 |
|---|---|
| [아키텍처](docs/ARCHITECTURE.md) | 앱·패키지 구성, 요청 흐름, 운영 구성 |
| [개발 가이드](docs/DEVELOPMENT.md) | 구조, 데이터 흐름, 디자인 기준, 접근성, 테스트 |
| [디자인 시스템](docs/DESIGN_SYSTEM.md) | 쇼핑몰 HUD·어드민 테마의 색·글꼴·모양 토큰과 공용 부품 |
| [시퀀스 다이어그램](docs/sequence-diagrams.md) | PC 견적과 호환성 검사, 모의 결제 주문, 어드민 판매 정보 변경과 쇼핑몰 반영 |
| [접근성 점검표](docs/accessibility.md) | KWCAG 2.2 33개 항목 대조 결과, Cache Components 주의점 |
| [배포](docs/deploy.md) | Cloudflare Workers(정적 자산) 정적 데모 빌드·배포, 서버 배포(Vercel·Neon)로 되돌리는 방법, 환경 변수, 마이그레이션, CI |
| [운영 런북](docs/RUNBOOK.md) | 확인할 곳, 심각도, 롤백 등 장애 대응 |
| [API](docs/API.md) · [외부 연동](docs/INTEGRATION.md) | 라우트 핸들러·서버 액션, V 제품 피드·Neon·Sentry |
| [그림 구도](docs/art-views.md) | 상품 그림 구도 추가, 사진 그림(`gear-photos/`) |
| [로드맵](ROADMAP.md) · [보안](SECURITY.md) · [결정 기록](docs/DECISIONS.md) | 마일스톤과 다음 후보, 보안 정책, 질문·결정 |
| [버전 기록](CHANGELOG.md) | 버전별 변경 내용 |

## 웹 폰트

| 글꼴 | 쓰는 곳 | 굵기 |
|---|---|---|
| Teko | 영문·숫자 제목·본문 | 400·500·700 |
| Noto Serif KR | 한글 큰 제목 | 500 |
| IBM Plex Sans KR | 본문(한글) | 400·500 |
| IBM Plex Mono | 영문 라벨·숫자·금액 | 400·500 |
| 나눔고딕코딩 | 한글 라벨 | 400 |

저작자·라이선스·원본은 아래 출처 표에 있습니다. 모두 Fontsource 패키지(`@fontsource/*`, Google Fonts와 같은 파일과 글자 묶음 조각)를 설치해 빌드에 넣고 같은 사이트에서 제공합니다(외부 글꼴 CDN 없음, 빌드에도 인터넷이 필요 없음). 어드민은 Lexend와 Noto Sans KR을 같은 방식으로 씁니다.

## 출처

| 자료 | 저작자 | 사용 허락 | 원본 |
|---|---|---|---|
| 트로피 아이콘 (두 앱의 파비콘·홈 화면 아이콘·머리글 로고) | Slidicon | Flaticon 무료 라이선스(저작자 표기 조건) | [Flaticon "Trophy"](https://www.flaticon.com/free-icon/trophy_3865212) — [Trophy icons created by Slidicon - Flaticon](https://www.flaticon.com/free-icons/trophy) |
| Teko (영문·숫자 제목·본문) | Indian Type Foundry | SIL OFL 1.1 | [Google Fonts](https://fonts.google.com/specimen/Teko) |
| Noto Serif KR (한글 큰 제목) | Google, Adobe (본명조) | SIL OFL 1.1 | [Google Fonts](https://fonts.google.com/noto/specimen/Noto+Serif+KR) |
| IBM Plex Sans KR (한글 본문) | Mike Abbink, Bold Monday (IBM) | SIL OFL 1.1 | [Google Fonts](https://fonts.google.com/specimen/IBM+Plex+Sans+KR) |
| IBM Plex Mono (영문 라벨·금액) | Mike Abbink, Bold Monday (IBM) | SIL OFL 1.1 | [Google Fonts](https://fonts.google.com/specimen/IBM+Plex+Mono) |
| Nanum Gothic Coding (한글 라벨) | Sandoll Communication (네이버 나눔글꼴) | SIL OFL 1.1 | [Google Fonts](https://fonts.google.com/specimen/Nanum+Gothic+Coding) |
| Lexend (어드민 영문 라벨·버튼·숫자) | Bonnie Shaver-Troup, Thomas Jockin 외 | SIL OFL 1.1 | [Google Fonts](https://fonts.google.com/specimen/Lexend) |
| Noto Sans KR (어드민 한글) | Google, Adobe (본고딕) | SIL OFL 1.1 | [Google Fonts](https://fonts.google.com/noto/specimen/Noto+Sans+KR) |
| Pretendard Bold (공유 이미지) | 길형진 (orioncactus) | SIL OFL 1.1 | [GitHub](https://github.com/orioncactus/pretendard) |

상품 그림 SVG는 모두 실제 제품을 보고 직접 그렸고, 로고와 상표 문양은 넣지 않았습니다. 사진 그림은 생성 이미지에서 배경을 지워 투명 WebP로 줄인 것입니다. 1.2.0의 HUD 화면(검은 노이즈 바탕, 십자 격자, 모서리 조준선, 뒤집은 라벨)은 The Digital Panda의 [The Spark](https://www.cssdesignawards.com/sites/the-spark/48435/)를, 그 전의 브라운관·VHS 콘셉트는 [arc marumo](https://www.arcmarumo.com/)를 참고했으며 두 사이트의 자료는 가져오지 않았습니다.
