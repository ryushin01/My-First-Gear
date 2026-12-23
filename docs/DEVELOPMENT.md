# 개발 가이드

## 전체 구조

pnpm 워크스페이스와 Turborepo로 묶은 모노레포입니다.

| 경로 | 역할 |
|---|---|
| `apps/shop` | 쇼핑몰. UnoCSS, Next.js 16 Cache Components(ISR 1분) |
| `apps/admin` | 어드민. Bulma 위에 1.7.0 테마(`src/_app/styles/admin.css`: 점 격자 바탕, `#005a8e` 한 가지 파랑, 왼쪽 고정 세로 메뉴, 중괄호 라벨, 계단 밑줄, 둘레 글자가 도는 원), 요청마다 DB를 읽는 동적 화면 |
| `packages/catalog` | 상품·카테고리 콘텐츠, 정렬·필터 쿼리, PC 호환성 검사, 조립 서비스 요금 |
| `packages/gear-art` | 상품 SVG 그림. 브라우저는 `<GearArt slug={…} />`로 미리 만든 그림 파일을 받고, 그림 코드는 `@mfg/gear-art/server`(서버 전용)에 있음 |
| `packages/hooks` | 두 앱이 함께 쓰는 React 훅. 중복 제출 잠금(`useSubmitLock`, `useActionFormLock`) |
| `packages/db` | Drizzle 스키마·마이그레이션(`migrations/`), 쿼리, 로컬 DB(PGlite) 실행 스크립트 |

두 앱은 Feature-Sliced Design v2.1을 따릅니다. Next.js와 이름이 겹치지 않도록 계층 이름은 `_app`, `_pages`를 쓰고, Next의 `app/` 라우트 파일은 `_pages`를 다시 내보내기만 합니다.

- 한 페이지에서만 쓰는 코드는 그 페이지 슬라이스의 `ui`·`api`·`model`에 둡니다 (예: PC 견적은 `_pages/pc-build`, 후기·Q&A·찜은 `_pages/product`). 두 곳 이상에서 쓰게 되면 features·widgets로 올립니다. 지금 features에는 로그인(`auth`), 어드민의 주문 상태 변경(`order-status`)만 있습니다.
- 같은 계층의 교차 import는 `@x` 공개 API로만 합니다 (`entities/product/@x/cart.ts`, `entities/member/@x/order.ts` 등).
- 서버 전용 코드는 `index.server.ts`로 내보냅니다 (`entities/product`, `entities/member`).
- `pnpm lint`가 steiger로 이 규칙을 검사합니다. `fsd/typo-in-layer-name`만 끕니다.

## 데이터 흐름

- **콘텐츠는 코드, 판매 정보는 DB.** 상품 설명·사양·그림·호환 정보는 `packages/catalog`(기본 상품 `coreProducts.ts`, 데스크 셋업 `deskSetupProducts.ts`, 1.1.0 고가 상품 `premiumProducts.ts`, 1.16.0 신상품 `newProducts.ts`(실사풍 그림 없이 종류별 선 그림), V에서 가져온 상품 `sync/`)에 두고, 어드민에서 바꾸는 가격·정가·재고·추천·노출만 `product_merch` 테이블에 둡니다. 행이 없는 상품(새로 올렸거나 동기화로 들어온 상품)은 코드의 기본값을 쓰고, 주문하거나 어드민에서 저장할 때 기본값으로 행을 만듭니다(`ensureMerch`, `updateMerch`).
- **RSS 피드:** 쇼핑몰은 `/feed.xml`(RSS 2.0)로 신상품과 업데이트 소식을 냅니다. 순수 함수는 `packages/catalog/src/sync/rss.ts`(`buildRss`, `productFeedItems`, `parseChangelog`, `changelogFeedItems`, `mergeFeedItems`), 라우트 핸들러는 `apps/shop/src/_app/feed/rssFeed.ts`이고 `apps/shop/app/feed.xml/route.ts`가 다시 내보냅니다. 요청 값을 읽지 않아 빌드할 때 정적으로 만들며, 상품은 `releasedAt`이 있는 것만(최신순 20건), 업데이트는 저장소 맨 위 `CHANGELOG.md`의 `## x.y.z - YYYY-MM-DD` 절(최신 10건, 앞부분 글 한 토막)입니다. 빌드할 때 파일 시스템을 읽으면 프로젝트 전체가 추적되므로, 업데이트 소식은 `node packages/catalog/scripts/sync-release-notes.mjs`가 `packages/catalog/src/sync/releaseNotes.ts`(생성 파일)로 미리 만들어 둡니다. **`CHANGELOG.md`를 고치고(버전을 올리고) 나면 이 스크립트를 한 번 실행해 결과를 함께 커밋합니다**(안 하면 `releaseNotes.test.ts`가 실패합니다). 모든 화면의 `<head>` 자동 발견 링크는 `rootMetadata`의 `alternates.types`입니다. 어드민에는 피드를 만들지 않습니다. 운영 주소: https://my-first-gear-ryushin01.ryushin01.workers.dev/feed.xml
- **V 연동:** 두 앱은 자기 제품만 `/feed/gear.json`으로 내보냅니다(쇼핑몰 `shopFeed()`, 정적 생성). 쇼핑몰은 V 피드를 `packages/catalog/src/sync/vFeed.ts`(생성 파일)에 두고, 슬러그나 별칭 표(`aliases.ts`)로 이미 파는 제품을 뺀 나머지만 상품으로 만듭니다(`productsFromV`). 스피커 한 쌍(`-active`/`-passive` 등)과 사운드바·서브우퍼(`-sub`)는 한 상품으로 묶고, 가격은 `vPrices.ts`(없으면 카테고리 기본값), 재고·평점은 모델 id 해시로 늘 같은 값을 줍니다. V에도 있는 상품에는 `vModelId`를 달아 상품 화면이 V로 이어 줍니다. V 피드를 손으로 받으려면 `node packages/catalog/scripts/sync-v-feed.mjs`(파일에서 읽을 때 `--from`)를 실행합니다. 받은 값은 정해 둔 필드와 범위만 통과시키고 하나라도 어긋나면 파일을 바꾸지 않습니다. 매일 `.github/workflows/gear-sync.yml`이 같은 일을 하고, 바뀌었으면 시험 뒤 main에 올립니다.
- **영어 병기:** 이름에 한글이 있는 상품은 `packages/catalog/src/english.ts`의 표로 영문 이름(`nameEn`)을, 한글 브랜드는 영문 표기(`brandEn`)를 붙입니다. 상품 카드·상품 화면·신호 카드·비교표·견적 선택지·브랜드 필터·공유 이미지에 `lang="en"`으로 함께 적고, 검색과 구조화 데이터(`alternateName`)에도 씁니다. 카드 전체가 링크인 신호 카드에서는 영문 줄을 `aria-hidden`으로 두어 링크 이름을 한글 이름 하나로 유지합니다. 상품을 새로 올리면 표에 영문 이름을 더합니다(직접 올린 상품은 시험이 빠진 것을 잡음). V에서 새로 들어온 상품은 표에 없으면 영문 없이 나오며, 매일 동기화는 막지 않습니다. 판매처·회사 자료에서 영문 표기를 찾지 못한 국내 소형 브랜드는 로마자로 적었습니다(표의 `// 로마자`).
- 쇼핑몰은 `getCatalog()`(`"use cache"`, 태그 `merch`)로 두 값을 합쳐 읽고, `CatalogProvider`로 클라이언트 컴포넌트에 나눠 줍니다. DB에 연결할 수 없으면 코드의 기본값을 씁니다.
- 주문은 서버 액션 `placeOrderAction`이 처리합니다. 클라이언트가 보낸 가격은 쓰지 않고, 한 트랜잭션 안에서 DB 가격으로 다시 계산하고 재고를 줄입니다. 같은 상품이 여러 줄이면 합친 수량으로 재고를 확인하고(서버 액션은 누구나 직접 부를 수 있음), 조립 서비스는 한 번만 받습니다. 주문 번호(`MFG-YYMMDD-NNNNNN`)는 암호학적 난수로 만들고 겹치면 새 번호로 다시 넣습니다. 그 뒤 `updateTag("merch")`로 캐시를 갱신합니다.
- 어드민이 판매 정보를 바꾸면 쇼핑몰의 `POST /api/revalidate`(헤더 `x-revalidate-secret`)를 호출해 캐시를 비웁니다.
- 장바구니와 PC 견적은 브라우저 `localStorage`에 둡니다. 견적은 `/build?b=…` 주소로 공유하고, 회원은 마이페이지에 저장할 수 있습니다.
- **회원 세션(1.9.0부터 Auth.js):** 쇼핑몰 회원 로그인은 Auth.js v5(`next-auth`)의 Credentials 공급자와 Drizzle 어댑터(`@auth/drizzle-adapter`)로 합니다. 설정은 `apps/shop/src/entities/member/api/auth.ts` 하나이고, 화면·액션은 `entities/member`의 `signInWithPassword`·`getSessionUser`·`getActionUserId`·`endSession`만 부릅니다.
  - 비밀번호: 이메일·비밀번호(scrypt 해시, 비동기로 계산해 이벤트 루프를 막지 않음)를 `authorize`에서 확인합니다. 입력은 zod로 검사하고, 없는 이메일도 가짜 해시를 한 번 검사해 응답 시간으로 가입 여부가 드러나지 않게 합니다. 기존 회원의 해시(`users.password_hash`)를 그대로 검사하므로 1.8.x 회원은 다시 가입하지 않고 같은 비밀번호로 로그인합니다.
  - 회원 테이블: Auth.js 회원 테이블을 따로 두지 않고 기존 `users`에 `auth_id`(문자열, Auth.js의 회원 id)·`email_verified`·`image` 열을 더했습니다. 어댑터는 `packages/db/src/authAdapter.ts`의 `authUsersView`로 같은 행을 Auth.js 모양으로 봅니다. 주문·후기 등은 그대로 정수 `users.id`를 가리키고, `auth_accounts`·`auth_sessions`·`auth_verification_tokens`는 `auth_id`를 가리킵니다(회원을 지우면 함께 지워짐). 외부 로그인(OAuth) 공급자는 키가 필요해 넣지 않았고, 넣으면 `auth_accounts`에 계정을 잇습니다.
  - 세션: Auth.js는 Credentials 공급자에 데이터베이스 세션을 지원하지 않아 JWT 세션(7일)을 쓰되, 로그인마다 `auth_sessions`에 행을 만들고 JWT에는 그 토큰(`sid`)만 담습니다. 회원을 읽을 때마다 이 행을 한 번의 질의로 확인하므로 로그아웃·데모 초기화·만료로 행이 없어지면 쿠키가 남아 있어도 바로 로그인이 아닙니다. 세션 쿠키는 Auth.js 기본값 `authjs.session-token`(https에서는 `__Secure-` 접두사와 `Secure`)이고 `HttpOnly`·`SameSite=Lax`이며, JWT는 암호화(JWE)되어 브라우저에서 내용을 볼 수 없습니다. 1.8.x의 `mfg_session` 쿠키와 `sessions` 테이블은 더 이상 쓰지 않습니다(배포 중 이전 배포가 읽을 수 있게 테이블은 이번 버전에 남겨 두고, 남은 행은 기록 정리가 지움).
  - 비밀값: Auth.js의 `AUTH_SECRET` 대신 `secret` 옵션에 기존 `MFG_SESSION_SECRET`을 넣습니다(새 비밀값 없음). 운영(Vercel)에는 꼭 있어야 하고, 이 컴퓨터에서 띄운 빌드는 로컬 전용 값을 씁니다.
  - CSRF·라우트: 로그인·로그아웃은 서버 액션에서 Auth.js의 `signIn`·`signOut`을 부르고(Next 서버 액션의 Origin 검사가 CSRF를 막음), `/api/auth/*` 경로는 열지 않습니다. `debug`를 끄고 로그인 실패는 로그에 남기지 않아 비밀번호가 로그에 나가지 않습니다.
  - 데모 입장: 로그인 화면의 "데모 회원으로 둘러보기"가 공개 데모 계정(`demo@myfirstgear.dev`)으로 같은 Credentials 로그인을 합니다. DB 연결 문자열이 없거나 DB에 닿지 않으면 서버 안 데모 DB(시드 데모 회원 포함)로 그대로 로그인합니다. `MFG_DEMO_DB=off`로 데모 DB를 끄면 어댑터 없이 뜨고, 로그인·가입·데모 입장은 "회원 서버에 연결할 수 없습니다"로 안내하며 화면은 그대로 뜹니다. 어드민은 데모 비밀번호를 쓰는 동안(`MFG_ADMIN_PASSWORD` 없음) 로그인 화면에 "데모로 둘러보기" 버튼이 있고, 서버가 데모 비밀번호를 넣어 같은 로그인(시도 제한 포함)을 합니다.
  - 화면 표시용 이름만 `mfg_member` 쿠키에 둡니다(Auth.js `events.signIn`이 둠). 서버 세션이 사라졌는데(데모 초기화·만료) 이 쿠키가 남으면, 서버 액션(`getActionUserId`)이 두 쿠키를 지우고 회원 동기화가 화면을 로그인 전 모습으로 바꿉니다. 로그아웃하면 이 기기의 장바구니·견적을 비웁니다(서버에 저장되어 다음 로그인 때 돌아옴).
- **시도 제한:** `login_attempts`(키는 해시)에 기록하고 `RATE_LIMITS`(`packages/db/src/member.ts`)의 규칙으로 막습니다.

  | 대상 | 키 | 한도 |
  |---|---|---|
  | 회원 로그인 | 이메일+IP / IP | 10분에 5번 틀림 / 10분에 30번 틀림 |
  | 어드민 로그인 | IP | 10분에 5번 틀림 |
  | 비회원 주문 조회 | IP | 10분에 10번 맞지 않음 |
  | 구매 상담 신청·회원 가입 | IP | 1시간에 5번 |

  이메일만 보면 남의 이메일로 일부러 틀려 그 사람을 잠글 수 있어 IP를 함께 봅니다. IP는 Vercel이 채우는 `x-forwarded-for`의 첫 값이고(`clientIp`), 같은 컴퓨터에서 온 요청(로컬 개발·E2E)은 IP 기준 제한을 건너뜁니다. E2E는 가짜 IP 헤더로 제한을 시험합니다.
  시도는 먼저 기록하고 센 뒤(`reserveAttempt`) 한도를 넘으면 그 기록을 지웁니다. 세고 나서 기록하면 동시에 온 요청이 모두 같은 수를 읽고 통과하기 때문입니다. 틀린 횟수만 세는 규칙(로그인·주문 조회)은 맞으면 잡아 둔 기록을 지웁니다(`releaseAttempt`).
- **회원 장바구니·견적 동기화:** 로그인하면 서버에 저장한 값(`member_states`)과 이 기기의 값을 합치고(같은 상품은 많은 수량), 바뀔 때마다 0.8초 모아 저장합니다(`widgets/crt-screen/ui/MemberSync.tsx`, `entities/member`의 `createMemberSaver`). 로그아웃은 아직 합치지 못한 값(불러오는 중이거나 실패)까지 지금 합치고 남은 저장을 먼저 보내며(`flushMemberSaves`), 서버가 받은 뒤에 세션을 지우고 받지 못하면 로그아웃하지 않습니다. 이미 불러온 회원도 화면을 옮길 때 1분에 한 번 서버 세션을 확인합니다. 저장 액션은 결과(`saved`·`signed-out`·`other-member`·`off`)를 돌려주고, 서버 세션이 끝났으면 로그아웃처럼 이 기기의 회원 장바구니·견적을 지웁니다(공용 컴퓨터에서 다음 사람 계정에 합쳐지지 않게, 서버 값은 다시 로그인하면 돌아옴). 이 기기의 값이 어느 회원 것인지 서명된 표식(`memberTag`, 회원 번호를 드러내지 않음)을 `mfg:member-owner`에 두고, 다른 회원으로 로그인하면 이전 회원의 값을 합치지 않고 버립니다(손님 값은 합침). 저장할 때도 이 표식을 보내, 그사이 다른 탭에서 다른 회원으로 로그인했으면 서버가 저장하지 않습니다. 회원 쿠키 없이 회원 값만 남아 있으면(세션이 끝난 뒤 다시 옴) 지웁니다. 세션을 읽는 코드는 `connection()`으로 요청 시점에만 실행합니다. 로그인 상태가 바뀌면 전체 페이지를 다시 불러옵니다 (Cache Components가 숨겨 둔 이전 화면이 남지 않게).
- **평점·후기 수:** 카탈로그의 누적 후기(가상 값)에 DB 후기를 더해 다시 계산합니다(`applyMerch`). 후기를 쓰면 `merch` 태그도 갱신합니다.
- **카탈로그 전송:** 가격·재고가 필요한 화면(목록, 검색, 견적, 장바구니, 결제, 비교)만 `WithCatalog`로 감쌉니다. 원본 카탈로그(설명·사양·그림)는 이미 브라우저 코드에 있으므로 서버는 판매 정보(`SalesInfo`: 가격·정가·재고·추천·평점·후기 수, 숨긴 상품은 빠짐)만 보내고 `CatalogProvider`가 `withSalesInfo`로 합칩니다. 화면마다 RSC가 73\~87 KB에서 26\~41 KB로 줄었고, 홈의 링크 프리페치도 그만큼 가볍습니다. 서버 컴포넌트는 `getCatalog()`(같은 캐시)를 씁니다.
- **주문 상태 이력:** 주문을 만들거나 상태를 바꿀 때 `order_events`에 남겨 배송 단계 타임라인으로 보여 줍니다(같은 상태로는 남기지 않음). 회원은 결제 완료·상품 준비 중일 때만 직접 취소할 수 있고, 어드민이 취소해도 재고가 돌아옵니다. 취소는 "취소할 수 있는 상태일 때만" 바꾸는 UPDATE 한 번이라 동시에 두 번 와도 재고는 한 번만 돌아오고, 취소한 주문은 다시 바꿀 수 없습니다.
- **후기·Q&A:** `"use cache"` + 태그 `community:{상품 id}`. 회원이 쓰면 `updateTag`, 어드민이 답하면 쇼핑몰 `/api/revalidate`에 태그를 보내 갱신합니다.
- 회원으로 주문하면 `orders.user_id`에 연결되어 마이페이지 주문 내역에 나옵니다. 비회원 주문 조회도 그대로 됩니다.
- **공유 주소:** `/build?b=`(마이페이지 "불러오기" 포함)와 `/setup?s=`는 열 때 한 번만 적용하고 주소에서 공유 값을 지웁니다. 고르던 것이 다르면 따로 남겨 "이전 ○○으로 되돌리기"를 보여 줍니다(`createShareUndo`, `SharedNotice`).
- **공유 미리보기:** "주소 복사"는 공유 주소(`/share/build?b=`, `/share/setup?s=`)를 줍니다. 이 경로는 메신저 미리보기 봇에 그 구성의 제목(칸 수·총액)과 공유 이미지(`/api/og/build`, `/api/og/setup`, 지금 판매가) 태그가 든 작은 HTML을 주고, 사람은 바로 `/build?b=`·`/setup?s=`로 넘깁니다(`sharePage`, `noindex`). 견적·셋업 화면의 메타데이터가 주소 값을 읽게 하면 Cache Components에서 화면이 요청마다 다시 그려지고 화면 데이터(RSC)가 두 번 실려(PC 견적 34 → 72 KB) 공유할 때만 도는 별도 경로로 나눴습니다.
- **재입고 알림:** 신청한 상품이 다시 들어오면(재고가 있고 판매 중) 회원 동기화가 처음 불러올 때 개수를 받아 머리글 My 옆에 `[입고 n]`으로 알리고, 누르면 마이페이지 재입고 목록으로 갑니다. 목록에서 "장바구니 담기"를 누르면 담고 그 알림을 마칩니다(`features/restock-alert`). 알림을 마치거나 바꾸면 클라이언트에서 수를 빼지 않고 서버에서 다시 받으며(`refreshRestockedCount`), 요청마다 번호를 매겨 가장 최근에 보낸 요청의 결과만 적습니다(서버가 이미 반영한 완료를 두 번 빼거나, 이름이 같은 다른 회원의 수가 섞이지 않게). 문자·메일 발송은 비용 항목이라 하지 않습니다.
- 스키마를 바꾸면 `pnpm --filter @mfg/db db:generate`로 `packages/db/migrations`에 마이그레이션을 만듭니다. 운영 배포(Vercel 빌드)와 로컬 DB 모두 `scripts/migrate.mjs`(Drizzle 마이그레이터)로 적용합니다. 이미 적용한 마이그레이션은 고치지 않고 새 마이그레이션을 추가합니다.

## 오류 처리

- **404·오류 화면:** 쇼핑몰은 `app/not-found.tsx`·`error.tsx`·`global-error.tsx`가 `src/_app/errors`의 HUD 화면을 다시 내보냅니다. 오류 화면은 저장값·회원 상태를 읽는 머리글 부분(장바구니 수량, 로그인 링크, 회원 동기화)을 뺀 `CrtScreen bare`로 그려, 그 부분이 원인이어도 다시 죽지 않습니다. 오류는 `reportError`로 모니터링에 보냅니다(Sentry DSN이 있을 때). 어드민은 같은 테마의 어드민 틀(`AdminShell`)로 같은 세 파일을 둡니다.
- **없는 상품·카테고리:** Cache Components에서는 `dynamicParams`를 쓸 수 없고, 부분 프리렌더가 껍데기를 먼저 보내 상태 코드는 200입니다. 대신 Next가 `noindex`를 붙이고, 그 화면의 메타데이터 제목도 404 화면과 같게 둡니다(`NOT_FOUND_TITLE`).
- **서버 액션을 직접 부를 때**(결제, 상담, 주문 조회, 견적 저장, 찜, 재입고, 로그아웃)는 `callAction`(`@mfg/hooks`)으로 감쌉니다. 연결이 끊기거나 서버가 던져도 `{ ok: false, message }`로 받아 잠금을 풀고 입력을 그대로 둡니다. 그대로 두면 `await`가 던져 버튼이 "처리 중"에 멈추고, 전환 안에서는 오류 화면까지 올라갑니다.
- **폼 액션(`useActionState`)**은 감싸지 않고 서버 액션을 그대로 넘깁니다(JS를 받기 전에도 제출되게). 대신 액션 안에서 `guardAction`(각 앱 `shared/lib/server`)으로 예상하지 못한 DB 오류를 잡아 입력값과 함께 안내합니다. `redirect()` 같은 Next 신호는 그대로 던집니다.
- **브라우저 저장값:** `createLocalStore`의 `parse`가 저장된 값을 정리합니다. 장바구니는 모양이 다른 줄을 빼고, 견적은 모르는 칸을 빼고, 목록은 문자열만 남깁니다. 쓸 수 없으면 초기값으로 시작합니다(머리글의 장바구니 수량이 모든 화면에서 읽으므로 깨진 값이 남으면 사이트 전체가 열리지 않음).

## 로컬 개발

`packages/db/scripts/with-db.mjs`가 PGlite(WASM Postgres)를 `pg-gateway`로 감싸 로컬 Postgres를 띄우고, 마이그레이션을 적용한 뒤 명령에 `MFG_DATABASE_URL`을 넘깁니다. 계정이나 Docker가 필요 없습니다.

```bash
pnpm dev                      # 로컬 DB 하나로 쇼핑몰(3000)·어드민(3001)을 함께 (DB 파일은 apps/shop/.local-db)
pnpm build && pnpm start      # 프로덕션 빌드를 같은 방식으로
pnpm --filter shop dev:db     # 앱 하나만: DB 파일은 apps/shop/.local-db에 남는다
pnpm --filter admin dev:db    # 같은 DB 폴더를 쓴다(PGlite 폴더는 한 프로세스만 열 수 있어 위 둘은 함께 띄우지 않음)
```

루트의 `pnpm dev`·`pnpm start`는 `packages/db/scripts/local-stack.mjs`입니다. `MFG_DATABASE_URL`·`DATABASE_URL`이 없으면 PGlite를 띄워 마이그레이션(시드 상품·데모 회원 포함)을 적용하고, 두 앱에 같은 `MFG_DATABASE_URL`과 캐시 갱신 값(`MFG_SHOP_URL=http://localhost:3000`, 로컬 전용 `MFG_REVALIDATE_SECRET`)을 넘깁니다. 연결 문자열이 있으면 그 DB를 씁니다. 포트는 `MFG_SHOP_PORT`·`MFG_ADMIN_PORT`로 바꿉니다. turbo로 두 앱의 `dev`만 띄우려면 `pnpm dev:turbo`입니다.

`.env` 없이 `pnpm start`로 띄운 프로덕션 빌드에서도 어드민에 로그인할 수 있도록, `MFG_ADMIN_SECRET`이 없으면 운영(Vercel, `VERCEL` 환경 변수)에서만 멈추고 이 컴퓨터에서는 로컬 전용 값을 씁니다(쇼핑몰 `MFG_SESSION_SECRET`과 같은 방식).

DB 없이 `pnpm --filter shop dev`(또는 `next start`)만 실행하면 앱 서버 안에 임시 데모 DB(PGlite, 메모리, 시드 상품·데모 회원)를 띄워 주문·조회·상담·회원이 그대로 됩니다(`packages/db/src/client.ts`의 `getDb`, PGlite 서버 코드는 개발 스크립트와 함께 쓰는 `src/localServer.ts`). 서버를 켤 때 `instrumentation.ts`가 미리 띄우고, 화면 위에 "데모 DB로 보고 있습니다" 안내가 보입니다(쇼핑몰은 `/api/demo-status`를 읽고, 어드민은 루트 레이아웃이 요청마다 판단). 설정한 DB가 접속 오류(연결 거부·시간 초과 등, 8초 제한)를 내면 30초 동안 같은 데모 DB를 쓰고 다시 접속해 봅니다. 쿼리 오류(문법·제약 조건)는 바꾸지 않고 그대로 냅니다. `MFG_DEMO_DB=off`면 데모 DB를 끄고 원래처럼 "서버에 연결할 수 없습니다"라고 안내하며, 빌드 중(`NEXT_PHASE=phase-production-build`)에는 띄우지 않아 정적 화면은 코드의 기본 카탈로그로 만듭니다. 서버 함수에는 PGlite(`serverExternalPackages`)와 마이그레이션 폴더(`outputFileTracingIncludes`)가 함께 들어갑니다.

두 앱은 프로덕션 빌드에서 서비스 워커(`apps/*/public/sw.js`, `@mfg/hooks`의 `useServiceWorker`)를 등록합니다. 화면(HTML)은 네트워크를 먼저 쓰고 받은 화면을 기기에 담아 두며(최대 60개, 리다이렉트·오류 응답은 담지 않음), 끊기면 담아 둔 화면이나 오프라인 안내 화면을 보여 줍니다. `/_next/static`은 담아 둔 것을 먼저, 그 밖의 같은 사이트 GET 파일은 담아 둔 것을 보여 주며 새로 받아 둡니다. 서버 액션·`/api/`·화면 전환용 RSC 요청·다른 사이트 요청은 건드리지 않습니다. 캐시 구조를 바꾸면 `sw.js`의 `VERSION`을 올립니다. 연결 끊김 안내는 `useOnline`(같은 패키지)이 `online`·`offline` 이벤트를 따라 `role="status"`로 보입니다.

앱을 따로 띄울 때 어드민에서 바꾼 가격·숨김·답변을 쇼핑몰에 바로 반영하려면 두 앱의 `.env.local`에 같은 `MFG_REVALIDATE_SECRET`을 넣고, 어드민에는 `MFG_SHOP_URL=http://localhost:3000`도 넣습니다(`apps/*/.env.example` 참고). 없으면 어드민이 캐시 갱신을 건너뛰어, 쇼핑몰에는 캐시 수명(1분 안팎)이 지난 뒤에 보입니다.

PGlite를 PostgreSQL 주 버전이 다른 판으로 올리면(0.3 → 0.5는 PostgreSQL 17 → 18) 예전 `.local-db` 폴더는 열 수 없습니다. 스크립트가 폴더의 버전과 지금 버전을 알려 주므로, 폴더를 지우고 다시 실행해 새로 만듭니다(로컬에서 넣은 주문·상담 등은 지워집니다).

| 환경 변수 | 쓰는 곳 | 설명 |
|---|---|---|
| `DATABASE_URL` | 두 앱 | 운영 Postgres(Neon) 연결 문자열. Vercel의 Neon 연동이 넣어 준다 |
| `MFG_DATABASE_URL` | 두 앱 | 로컬·테스트 DB 연결 문자열 (`with-db.mjs`가 넣어 줌, `DATABASE_URL`보다 우선) |
| `MFG_REVALIDATE_SECRET` | 두 앱 | 쇼핑몰 캐시 갱신 엔드포인트의 비밀 값 |
| `MFG_SESSION_SECRET` | 쇼핑몰 | 회원 세션(Auth.js JWT) 암호화·서명 키. Auth.js `secret` 옵션으로 넘기므로 `AUTH_SECRET`은 따로 두지 않는다 (Vercel 운영 필수, 로컬은 개발용 기본값) |
| `CRON_SECRET` | 쇼핑몰 | 데모 초기화 크론(`/api/cron/reset-demo`) 확인용 |
| `NEXT_PUBLIC_SITE_URL` | 쇼핑몰 | 선택. sitemap·OG 절대 주소. 없으면 Vercel의 운영 주소(`VERCEL_PROJECT_PRODUCTION_URL`) |
| `MFG_SHOP_URL` | 어드민 | 쇼핑몰 주소 (캐시 갱신 호출용) |
| `MFG_ADMIN_SECRET` | 어드민 | 세션 쿠키 서명 키 (운영 필수) |
| `MFG_ADMIN_PASSWORD` | 어드민 | 로그인 비밀번호. 없으면 공개 데모 비밀번호 `demo-admin` |

## 디자인 기준 (쇼핑몰)

1.2.0부터 The Digital Panda의 [The Spark](https://www.cssdesignawards.com/sites/the-spark/48435/)(SF 통신 단말 같은 HUD)를 참고합니다. 로고는 그대로 두고, 그 사이트의 자료나 레이아웃은 복제하지 않았습니다. 카테고리를 채널(CH 01~35)로 보는 구조는 이전 브라운관 콘셉트에서 이어 왔습니다.

- 색: 바탕 `#050505`, 화면 글자 `#f5f5f2`(색이 치우치지 않은 흰색), 회색 `#dcdcd7`·`#bbbbbb`, 포인트 `#ff3131`, HUD 선 흰색 28% (`uno.config.ts`, `globals.css`의 `--line`)
- 글꼴(사용자가 견본에서 고른 조합): 영문·숫자 제목·본문 Teko, 한글 큰 제목 Noto Serif KR, 한글 본문 IBM Plex Sans KR, 영문 라벨·숫자 IBM Plex Mono, 한글 라벨 Nanum Gothic Coding. 모두 Fontsource 패키지(Google Fonts와 같은 파일)를 설치해 빌드에 넣습니다. 라틴 글꼴(Teko·IBM Plex Mono)은 `next/font/local`로 미리 받고 대체 글꼴 지표를 만들며, 한글 글꼴은 글자 묶음 조각 CSS(`@fontsource/*/<굵기>.css`)를 그대로 쓰고 대체 글꼴 지표는 `src/_app/fonts/korean.css`에 둡니다. 빌드에 인터넷이 필요 없습니다. 한글 글꼴은 굵기마다 글자 묶음별 `@font-face` 규칙이 100개 남짓 붙어 CSS가 커지므로 쓰는 굵기만 둡니다(본문 400·500, 제목 500, 라벨 400).
- 장치: 화면 네 모서리 조준선(`.crt-overlay`), 120px 십자 격자(`.crt-screen::before`, 고정 층이라 스크롤 때 다시 칠하지 않음), 흰 바탕에 검은 글자로 뒤집은 표시(`hud-tag`), 왼쪽 위·오른쪽 아래 조준선을 단 상자(`.hud-frame`, 상품 화면의 `.crt-inset`), ON/OFF 상자 토글(`SwitchMark`), `[대괄호]` 고정폭 라벨, 타임코드
- 모서리 둥글기는 테마 토큰에서 모두 0입니다(`rounded-full`만 원). 머리글·상태 표시줄 바탕은 불투명해 뒤 본문이 비치지 않습니다.
- 노이즈는 화면보다 넓게 깐 층을 `transform`으로 네 위치에 옮깁니다(`steps(4)`). `background-position`을 움직이면 가만히 둔 화면에서도 매 프레임 스타일을 다시 계산하고 다시 칠합니다. 노이즈 타일은 360px입니다. 180px이면 브라우저가 이 장식 그림을 LCP 후보로 잡아 실제 제목 대신 노이즈가 LCP가 됩니다.
- 셀렉트는 `shared/ui`의 `Select`를 씁니다. 기본 화살표를 끄고 직접 그린 화살표를 글자 왼쪽 간격과 같은 자리에 둡니다(어드민은 Bulma 화살표 위치를 `admin.css`에서 같은 기준으로).
- 글자를 휘거나 기울이는 장식은 쓰지 않고, 목록·견적·결제 화면은 읽기 쉽게 평평하게 둡니다.
- 상품 그림은 `packages/gear-art`에 있습니다. `art.model`(상품 slug)에 맞는 실사풍 그림이 `src/models/`(PC 부품 `pc.tsx`, 기기·모니터 `devices.tsx`, 탈것 `vehicles.tsx`, 시계 `watches.tsx`, 아웃도어 `outdoor.tsx`, 데스크 셋업 `desk.tsx`, 1.1.0 고가 상품 `premium.tsx`)에 있으면 그것을, 없으면 `art.kind`별 선 그림(`drawings.tsx`)을 씁니다.
- 쇼핑몰은 빌드할 때 상품마다 그림을 SVG 파일(`/art/<slug>.svg`, `app/art/[file]/route.ts`)로 미리 만들고, 화면은 `GearArt`로 이 파일을 이미지로 받습니다. 그림 코드는 `@mfg/gear-art/server`로만 내보내 브라우저 번들에 들어가지 않으므로, 그림을 더해도 JS 크기는 그대로입니다. 사진 그림(생성 이미지에서 배경을 지워 투명 WebP로 줄인 것)은 `apps/shop/public/art/<slug>.webp`(다른 구도는 `<slug>--<구도 id>.webp`)에 있으면 SVG 대신 쓰입니다. 1.15.0부터는 저장소 맨 위 `gear-photos/<slug>/`에 `1.png`, `2.png`…를 넣고 `pnpm photos`를 돌리면 WebP 변환과 목록 등록이 함께 됩니다([사진 그림](art-views.md#사진-그림), 폴더 이름 표 `gear-photos/폴더이름.csv`). 첫 화면의 큰 그림(상품 화면, 홈 신호 카드)은 `priority`로 바로 받고 나머지는 화면에 다가올 때 받습니다. 이미지 안의 그림은 페이지 글자색을 물려받지 못해 선 색(`currentColor`)을 화면 글자색 `#f5f5f2`로 칠합니다(`shared/lib/art`의 `artSvg`, 공유 이미지도 같은 함수). 상품 하나에 앞/뒤/옆/세부 같은 구도를 여러 장 두는 방법은 [제품 그림 구도 추가하는 법](art-views.md)입니다.
- 실사풍 그림은 실제 제품의 형태·색·재질을 참고하고, 로고·엠블럼·상표 문양과 글자(`<text>`)는 넣지 않습니다. 같은 그림이 한 화면에 여러 번 나와 id가 겹치므로 그라데이션 대신 면을 겹쳐 명암을 냅니다. 공유 이미지 직렬화기(`toSvgString`)가 읽을 수 있게 훅 없는 JSX로만 씁니다.

## 접근성 (KWCAG 2.2)

33개 항목 대조 결과는 [접근성 점검표](accessibility.md)에 있습니다. 개발할 때 지키는 것:

- 폼은 레이블·필수 표시·도움말·오류를 `aria-describedby`로 연결하고, 제출에 실패하면 오류 요약으로 초점을 옮깁니다. 실패해도 입력값을 돌려받아 다시 채웁니다 (React 폼 액션은 제출 뒤 폼을 비우므로).
- 중복 제출은 `useSubmitLock`/`useActionFormLock`(`packages/hooks`, 각 앱의 `shared/lib`이 다시 내보냄)의 `useRef` 잠금으로 막습니다. 상태 값(`pending`)은 다음 렌더에야 바뀌어 빠른 연속 클릭을 못 막기 때문입니다. 성공 뒤 화면을 떠나는 폼은 실패했을 때만 잠금을 풉니다.
- 고정 id를 쓰지 않습니다. Cache Components가 이전 화면을 숨긴 채 DOM에 남겨 id가 겹칩니다. 클라이언트 컴포넌트는 `useId`, 서버 컴포넌트는 화면마다 다른 접두사를 씁니다.
- 움직이는 효과는 하단 "효과" 토글과 `prefers-reduced-motion`으로 멈출 수 있어야 합니다.
- 조작 요소는 24×24px 이상(헤더 링크 32px, 버튼 44px)으로 둡니다.

## 테스트

| 명령 | 내용 |
|---|---|
| `pnpm test` | `packages/catalog` 호환성·검색·예산 추천·판매 정보 덧칠·V 동기화·피드·영어 병기·상품 조회·카테고리·배송비(63), `packages/hooks` 중복 제출 잠금·서버 액션 호출·연결 상태·폼 잠금·서비스 워커 등록(9), `packages/db` 로컬 Postgres(PGlite) 통합 테스트(36: 주문·재고 정합성, 같은 제출 재전송, 시도 제한·동시 요청, 기록 정리, 행 없는 상품 저장·주문, `.env` 없음·DB 끊김 때 데모 DB 포함), 쇼핑몰 컴포넌트·접근성·저장값 정리·공유 되돌리기·장바구니 호환성·동기화·로그아웃 전 저장·다른 회원 값 가리기·재입고 알림 수·그림 파일·로컬 글꼴·연결 끊김과 데모 DB 안내, 장바구니·견적 요약과 저장·비교 목록·결제 대기·셋업 저장·입력 검사·공유 미리보기 이스케이프·요청 IP 테스트(123), 어드민 컴포넌트·세션·로컬 글꼴·데모 입장·세션 확인·메뉴·상태 이름 테스트(23) |
| `pnpm --filter shop test:e2e` | 쇼핑몰 프로덕션 빌드 + 로컬 DB, 데스크톱·모바일 130개와 `.env` 없이 띄운 서버 2개. 재방문 오프라인(서비스 워커로 본 화면 다시 열기·끊김 안내·오프라인 안내 화면), `.env`·DB 없이 데모 회원 둘러보기와 주문, 전체 기어 더 보기와 초점 이동, 검색, 빠른 견적, 비교, 최근 본 상품, 장바구니 호환성, 기기 간 동기화, 주문 취소·배송 단계, 재입고 알림, 로그인 시도 제한, 세션 무효화, sitemap·OG·구조화 데이터, 성능 예산(홈 글꼴 700KB 이하, 카탈로그 화면 전송량) 포함. 404 화면, 결제 중 연결 끊김·응답만 끊긴 재결제(주문 1건), 깨진 저장값, 서버 세션 소멸 뒤 화면, 로그아웃 뒤 장바구니, 로그아웃 없이 다른 회원으로 가입해도 이전 장바구니가 합쳐지지 않음, 공유 견적 되돌리기, 비회원 조회 시도 제한, 공유 미리보기(봇). 25개 주소의 가로 넘침·24px 미만 조작 요소·axe, 중복 id, 캐러셀 키보드, 필터, 결제·조회, PC 견적, 상담, 회원 가입·로그인, 후기·Q&A·찜, 마이페이지, 더블 클릭 |
| `pnpm --filter shop test:smoke` | 운영 주소를 대상으로 읽기 전용 스모크 테스트 (배포 직후 GitHub Actions가 자동 실행) |
| `pnpm --filter admin test:e2e` | 쇼핑몰과 어드민을 같은 DB로 띄워 데스크톱·모바일 54개와 `.env` 없이 띄운 어드민 1개(데모 DB 안내·데모로 둘러보기). 재방문 오프라인, 인터넷 없이(localhost 밖 요청을 모두 막고) 쇼핑몰 5개 화면·주문서·어드민 로그인·상품·주문·회원 화면이 내용과 함께 뜨고 axe 위반이 없는지(`offline.spec.ts`), 로그인, 가격 변경 반영, 주문·상담 상태, 어드민 취소 재고 복구, 문의 답변 반영, 재입고 알림(재고 변경 → 회원 머리글 → 담기), 두 앱 보안 헤더, 가로 넘침·axe, 데모 초기화 크론 |

- `pnpm check`(`scripts/check.mjs`)가 CI와 같은 검사를 돌립니다: `static`(형식·린트·타입·단위 테스트와 커버리지 표) → `build` → `e2e [shop|admin] [--shard=1/2]` → `budget`(두 앱 size-limit, Lighthouse CI). CI는 같은 단계를 작업으로 나눠 부릅니다.
- 커버리지: 각 패키지의 `vitest.config`가 루트 `vitest.coverage.ts`를 써서 v8로 잽니다. 로직 계층(도메인 `packages/catalog`, 데이터·API 처리 `packages/db`, 유틸 `packages/hooks`, 두 앱의 상태·규칙 `model`과 유틸 `shared/lib`(공유 이미지 그림 `og/render*` 제외), 어드민 HTTP 요청 `shared/api`)은 줄·문장·함수·분기 80% 이상이어야 하고, 앱 전체는 1.9.2에 잰 값(쇼핑몰 줄 40·문장 39·함수 41·분기 29%, 어드민 21·20·19·19%)을 기준선으로 둡니다. 화면(ui)과 서버 액션(api)은 E2E가 함께 검사합니다. `scripts/coverage-summary.mjs`가 패키지별 표를 GitHub Actions 실행 요약에 씁니다.
- 시각 회귀: `apps/*/e2e/visual.spec.ts`가 주요 화면(쇼핑몰 홈·카테고리·상품·PC 견적·빈 장바구니·로그인, 어드민 로그인·상품 판매 정보)과 대화상자(PC 견적 부품 고르기, 어드민 휴대폰 메뉴)를 데스크톱·휴대폰에서 찍어 비교하고, 대화상자는 axe로도 검사합니다. 효과(노이즈·타임코드)는 끄고 시계(`<time>`)는 가립니다. 글꼴 렌더링이 OS마다 달라 리눅스에서만 돌고 기준 이미지(`visual.spec.ts-snapshots/*-linux.png`)는 CI(ubuntu)가 만듭니다. 기준 이미지가 없거나 화면이 바뀌면 CI가 실패하며 새 이미지를 결과물(`e2e-<앱>-<번호>`)로 남깁니다. 의도한 변경이면 `gh run download <실행 번호>`로 받아 `apps/*/e2e/visual.spec.ts-snapshots/`에 넣고 커밋합니다. 레퍼런스 사이트나 다른 서비스의 화면은 찍지 않습니다.
- Lighthouse CI(`pnpm --filter shop lhci`, `apps/shop/scripts/lhci.mjs`)는 빈 포트를 골라 `next start`를 띄우고, 결과를 외부에 올리지 않고 `apps/shop/.lighthouseci/`에 파일로 남깁니다. 기준(`lighthouserc.json`)은 그대로입니다. 번들 예산은 쇼핑몰(JS 410 kB·CSS 92 kB, 기존)과 어드민(JS 237 kB·CSS 188 kB, 1.9.2에 잰 225.6·179.2 kB에 약 5% 여유)입니다.
- CI 시간 줄이기: PR에 새로 푸시하면 이전 실행을 취소하고, 빌드는 한 번만 해서 결과물(`.next`, 1일 보관)을 E2E 4개 작업(앱마다 2개로 나눔)과 예산 작업이 받아 씁니다. pnpm 저장소·`.next/cache`·Playwright 브라우저를 캐시하고, 문서(`docs/`, `*.md`)만 바뀐 PR은 정적 검사만 합니다. 결과물은 실패할 때만 3일 남깁니다. 모든 작업은 `check` 작업 하나로 모아 보여 줍니다.
- 컴포넌트 테스트는 컴포넌트 옆 `*.test.tsx`에 둡니다 (Vitest + Testing Library, jsdom).
- `src/components.a11y.test.tsx`가 공용 컴포넌트(상품 카드의 할인·품절·상담 상태, 테이프 표지, 실제로 그려지는 상품 그림마다 하나, 입력 칸과 오류 요약 등)를 렌더링해 axe로 검사합니다. 명도 대비는 jsdom에서 판단할 수 없어 E2E에서 검사합니다.
- Node 25 이상에서 켜지는 실험 기능인 전역 `localStorage`가 jsdom 저장소를 가리므로, Vitest는 `--no-experimental-webstorage`로 실행합니다 (`vitest.config.mts`).
- E2E는 먼저 `pnpm build`로 두 앱을 빌드해 둡니다. 다시 빌드할 때는 예전 서버를 끄고 `.next`를 지웁니다. 서버가 떠 있으면 재생성한 페이지를 새 `.next`에 덮어쓸 수 있습니다.
- Cache Components가 숨겨 둔 화면 때문에 E2E 선택자는 `getByRole`처럼 보이는 요소만 고르는 것을 씁니다.

## 코드 서식

- Prettier 3(`printWidth` 150)로 맞춥니다. `pnpm format`이 고치고, CI는 `pnpm format:check`로 검사합니다. 줄 너비는 기존 코드가 바뀌는 양이 가장 적은 값으로 골랐습니다.
- 마크다운은 Prettier가 표 칸을 맞추느라 원문 한 줄이 지나치게 넓어져 `.prettierignore`로 뺍니다. `pnpm-lock.yaml`과 drizzle 마이그레이션 스냅숏도 생성 파일이라 뺍니다.
- ESLint 설정에는 서식 규칙이 없어 Prettier와 겹치지 않습니다.
- CSS는 Stylelint(`stylelint-config-standard`, `pnpm lint:css`)로 검사합니다. 클래스 이름은 BEM 소문자 관례를 따릅니다. `:not(a):not(b)`를 `:not(a, b)`로 바꾸면 선택자 특이도가 낮아져 Bulma 덮어쓰기가 질 수 있어 `selector-not-notation`을 끄고, 어드민 CSS는 순서가 아니라 특이도로 우선순위를 정하므로 `no-descending-specificity`를 끕니다.
- 커밋 전: `pnpm install`이 `prepare`로 husky를 설치하고 `.husky/pre-commit`이 `lint-staged`(`lint-staged.config.mjs`)를 돌려 바뀐 파일에만 ESLint(앱별, `--fix`)·Stylelint(`--fix`)·Prettier를 적용합니다. CI와 `.git`이 없는 곳에서는 설치가 실패하지 않고 `--no-verify`로 우회하지 않습니다.

## 품질 예산

- **번들 크기:** `pnpm --filter shop size`가 쇼핑몰 전체 JS 410 kB, CSS 92 kB(gzip)를 넘으면 실패합니다. 기준은 `.size-limit.json`에 있습니다. 전체 JS는 모든 조각의 합계라, Turbopack이 작은 공유 조각을 화면별 조각에 합치면(첫 화면 요청 수를 줄이는 기본 동작) 같은 코드가 여러 번 세어집니다. 0.15.0에서 합계가 338 → 401 kB로 늘었지만 화면별 첫 JS(클라이언트 참조 매니페스트의 진입 조각)는 1.3\~2.1 kB만 늘어(홈 60.4 → 62.4 kB) 기준을 410 kB로 올렸습니다. 1.1.0에서 상품이 91 → 290개가 되며(원본 카탈로그는 브라우저 코드에 있음) 401 → 424 kB가 되어, 매일 동기화로 늘어날 몫까지 더해 440 kB로 올렸습니다. 1.3.0에서 상품 그림을 빌드 때 만든 SVG 파일로 옮겨 그림 코드가 브라우저 번들에서 빠지며 425 → 395 kB(화면별 첫 JS 홈 106.3 → 82.7 kB)가 되어 기준을 410 kB로 다시 낮췄습니다. 1.4.0에서 영문 이름 260개가 브라우저 카탈로그에 들어가 395 → 402 kB(홈 첫 JS 82.7 → 89.1 kB)가 되었습니다. 화면별 크기는 `.next/server/app/**/page_client-reference-manifest.js`의 `entryJSFiles`로 확인합니다. 1.13.0에서 사진 그림 등록부(`views.ts`)가 브라우저 코드에 들어와 합계가 411 kB로 한도를 넘었는데, 같은 모듈이 화면별 조각 6\~11곳에 복제되고 있었습니다. 1.14.0에서 쇼핑몰 `next.config.ts`의 `experimental.turbopackChunking.minChunkSize`를 기본 50000에서 10000으로 낮춰 328 kB가 되었습니다(값을 올리면 늘어납니다: 200000이면 562 kB). 기준 숫자는 그대로입니다.
- **번들 분석:** `pnpm --filter shop analyze`·`pnpm --filter admin analyze`가 어떤 모듈이 어느 경로의 번들에 실리는지 보여 주는 화면을 띄웁니다. Turbopack 빌드라 webpack용 `@next/bundle-analyzer`는 쓰지 않고 Next.js 내장 `next analyze`를 씁니다(결과만 저장하려면 `--output`).
- **Lighthouse:** `pnpm --filter shop lhci`가 쇼핑몰의 첫 화면·상품 상세·데스크 셋업·PC 견적이 데스크톱 기준 성능 90·접근성 100·권장 사항 95·SEO 90점, LCP 2.5초·TBT 200ms·CLS 0.1 이하인지 3번씩 재서 확인합니다. 기준은 `lighthouserc.json`에 있습니다.
- **접근성 린트:** `eslint-config-next`는 jsx-a11y 규칙을 몇 개만 켭니다. 플러그인은 이미 등록되어 있어 `eslint.config`에서 recommended 규칙만 더해 모두 켭니다. 레이블 글자가 `label > span > span`에 있는 선택지가 있어 `label-has-associated-control`의 찾는 깊이는 3입니다. 홈 캐러셀의 화살표 키·옆 테이프 클릭은 이전·다음 버튼이 키보드 대안이라 그 줄만 예외로 둡니다.

두 검사 모두 프로덕션 빌드가 먼저 있어야 하며, CI는 빌드 뒤에 돌립니다.

## 모니터링

쇼핑몰은 `apps/shop/instrumentation-client.ts`가 화면을 그리기 전에 `_app/monitoring`을 켜고, Sentry와 web-vitals는 나중에 따로 받습니다. Sentry는 페이지를 다 받은 뒤(load) 브라우저가 한가할 때 받고, load가 10초 안에 오지 않으면 그때 바로 받습니다.

| 환경 변수 | 내용 |
| --- | --- |
| `NEXT_PUBLIC_SENTRY_DSN` | 있으면 처리하지 못한 오류와 나쁜(poor) Web Vitals를 Sentry로 보냅니다. 없으면 Sentry를 번들에 넣지 않고, 개발 모드에서 Web Vitals를 콘솔에만 찍습니다 |

- Sentry에는 오류 내용만 보내고 사용자 정보·쿠키·헤더·쿼리 문자열, 방문 기록(세션), 이동·클릭 기록(브레드크럼), 콘솔 기록은 모으지 않습니다. 오류에 붙는 콜백 인수, Error가 아닌 일반 객체로 거부된 Promise의 필드 값(`extra.__serialized__`), 주소의 `#` 뒤도 보내기 전에 지웁니다. Sentry를 받기 전에 난 오류는 20개까지 모아 두었다가 처리되지 않은 오류로 보냅니다.
- 쓰는 함수만 `sentry.ts`에서 다시 내보내 약 31 kB(gzip)로 받습니다. 모듈 전체를 불러오면 리플레이·피드백까지 들어가 140 kB가 됩니다.
- 브라우저 오류만 모읍니다. 서버에서 난 오류는 호스팅(Vercel 등)의 로그로 확인합니다.

## 의존성 갱신 (Dependabot)

`.github/dependabot.yml`이 npm 패키지는 매주 부 버전·패치를 한 PR로 묶어 올리고, 주 버전은 패키지마다 따로 PR을 엽니다. GitHub Actions는 주 버전까지 매달 한 PR로 묶어 올립니다. 주 버전이 든 PR은 변경 내역을 확인하고 CI가 통과할 때만 병합합니다.

다음 주 버전은 받지 않습니다(이유는 설정 파일 주석).

| 패키지 | 머무는 버전 | 이유 |
| --- | --- | --- |
| `typescript` | 5 | typescript-eslint가 TypeScript 7을 지원하지 않음 |
| `eslint` | 9 | eslint-config-next의 eslint-plugin-react·jsx-a11y·import가 9까지만 지원 |
| `@types/node` | 24 | 실행하는 Node 버전(`.nvmrc`)에 맞춤 |
