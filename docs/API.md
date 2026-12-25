# API

Next.js Route Handler와 서버 액션입니다. REST API를 따로 두지 않습니다. 경로·비밀은 `docs/INTEGRATION.md`, 보안은 `SECURITY.md` 참고.

## Route Handler(쇼핑몰 `apps/shop/app`)

| 경로                              | 메서드 | 인증                                  | 내용                                                                        |
| --------------------------------- | ------ | ------------------------------------- | --------------------------------------------------------------------------- |
| `/api/revalidate`                 | POST   | 헤더 `x-revalidate-secret`            | 캐시 태그 갱신. 본문 `{ tags? }`(없으면 `merch`). 허용 태그는 `merch`와 `community:p-xxx-000` 형식, 20개까지 |
| `/api/cron/reset-demo`            | GET    | `Authorization: Bearer <CRON_SECRET>` | 만료 기록 정리, `MFG_DEMO_RESET`이 `off`가 아니면 데모 초기화(Vercel Cron)  |
| `/api/demo-status`                | GET    | 없음                                  | `{ demo: boolean }`. 서버 안 데모 DB 사용 여부(화면 위 안내가 읽음)         |
| `/api/og/build`, `/api/og/setup`  | GET    | 없음                                  | 공유 OG 이미지                                                              |
| `/feed.xml`, `/feed/gear.json`    | GET    | 없음                                  | RSS 2.0, V용 제품 목록 JSON                                                 |
| `/share/build`, `/share/setup`    | GET    | 없음                                  | 메신저 미리보기용 공유 페이지                                               |
| `/art/[file]`                     | GET    | 없음                                  | 빌드 때 만든 상품 SVG                                                       |
| `/sitemap.xml`, `/robots.txt`     | GET    | 없음                                  | 검색 노출                                                                   |

어드민은 `/api/demo-status`만 갖습니다.

정적 데모 빌드(Cloudflare Workers(정적 자산))에는 요청이 필요한 라우트(`route.dynamic.ts`: `/api/revalidate`, `/api/cron/reset-demo`, `/api/demo-status`, `/api/og/*`, `/share/*`)가 없습니다. `/share/*`는 `_redirects`로 견적·셋업 화면에 보내고, 서버 액션은 같은 함수가 브라우저에서 브라우저 DB로 돕니다([배포](DEPLOYMENT.md#정적-데모-cloudflare-workers-정적-자산)).

## 서버 액션

모든 입력은 서버에서 zod로 다시 검사합니다. 직접 부르는 액션은 `callAction`(`@mfg/hooks`)으로 감싸 `{ ok, message }`로 받고, 폼 액션은 `guardAction`으로 예상 밖 DB 오류를 안내로 바꿉니다.

- 쇼핑몰 회원: `loginAction`, `demoLoginAction`, `signupAction`, `logoutAction`(`features/auth`)
- 주문·상담: `placeOrderAction`(서버가 DB 가격으로 다시 계산·재고 차감), `lookupOrderAction`, `createConsultAction`(`entities/order`), `cancelOrderAction`, `createInquiryAction`, `deleteBuildAction`(`_pages/my`)
- 후기·Q&A·찜·재입고: `createReviewAction`, `createQuestionAction`, `toggleWishAction`, `getWishAction`, `toggleRestockAction`, `getRestockAction`, `getRestockedCountAction`
- 견적·회원 동기화: `saveBuildAction`, `loadMemberStateAction`, `checkMemberSessionAction`, `saveMemberCartAction`, `saveMemberBuildAction`
- 어드민: `loginAction`, `demoLoginAction`, `logoutAction`, `updateOrderStatusAction`, `updateMerchAction`, `updateConsultStatusAction`, `answerInquiryAction`, `answerQuestionAction`

## 시도 제한

`packages/db/src/member.ts`의 `RATE_LIMITS`: 회원 로그인 10분에 5번(이메일+IP)·30번(IP) 틀림, 어드민 로그인 10분에 5번, 비회원 주문 조회 10분에 10번, 상담 신청·회원 가입 1시간에 5번. 같은 컴퓨터(로컬·E2E)에서 온 요청은 IP 기준 제한을 건너뜁니다.
