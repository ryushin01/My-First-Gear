# 보안 정책

## 취약점 제보

공개 이슈나 PR에 취약점 내용을 적지 말고, 저장소의 **Security 탭 → Report a vulnerability**(GitHub 비공개 취약점 신고)로 알려 주세요.

- 포함할 내용: 쇼핑몰·어드민 중 어느 쪽인지, 경로(화면 주소·`/api/*`·서버 액션), 재현 단계, 예상 영향
- 확인 회신은 영업일 기준 3일 안을 목표로 하고, 고쳐진 버전을 낼 때까지 비공개로 다룹니다
- 지원 버전은 최신 릴리스입니다. 가격·재고·주문·회원은 모두 가상 데이터입니다

## 비밀값

- 운영 정적 데모(Cloudflare Workers(정적 자산), 1.11.0부터)에는 비밀값이 없습니다. 회원·세션·주문은 방문한 브라우저 안의 데모 DB에만 있고 서버로 보내지 않으므로 보안 경계가 아닙니다(공개 데모 데이터).
- 서버 배포의 비밀값은 Vercel 환경 변수(Sensitive)에만 둡니다: `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `MFG_SESSION_SECRET`, `MFG_ADMIN_SECRET`, `MFG_ADMIN_PASSWORD`, `MFG_REVALIDATE_SECRET`(두 앱이 같은 값), `CRON_SECRET`. 이름과 설명은 `apps/*/.env.example`과 `docs/DEPLOYMENT.md`에 있습니다
- `NEXT_PUBLIC_*`에는 비밀값을 넣지 않습니다(`NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SENTRY_DSN`만 씀). `.env*`와 `.local-db`를 커밋하지 않습니다
- 공개 데모 비밀번호(어드민 `demo-admin`, 데모 회원)는 가상 계정용 공개 값입니다

## 인증·인가

- 쇼핑몰 회원 로그인은 Auth.js v5 Credentials 공급자 + Drizzle 어댑터입니다. 비밀번호는 scrypt 해시로 저장하고, 없는 이메일도 가짜 해시를 검사해 응답 시간으로 가입 여부가 드러나지 않게 합니다. 세션은 JWT(7일)에 `auth_sessions` 행의 토큰만 담아, 로그아웃·초기화·만료 때 바로 무효가 됩니다
- 어드민은 `MFG_ADMIN_SECRET`으로 서명한 세션을 씁니다. `X-Robots-Tag: noindex`와 `robots` 메타로 검색에 노출하지 않습니다
- 서버 액션은 누구나 직접 부를 수 있으므로 입력을 zod로 다시 검사하고, 주문은 클라이언트가 보낸 가격을 쓰지 않고 한 트랜잭션에서 DB 가격으로 다시 계산합니다
- 시도 제한(`login_attempts`, 키는 해시): 회원 로그인 10분에 5번(이메일+IP)·30번(IP) 틀림, 어드민 로그인 10분에 5번, 비회원 주문 조회 10분에 10번, 상담 신청·회원 가입 1시간에 5번
- `POST /api/revalidate`는 `x-revalidate-secret`을, `/api/cron/reset-demo`는 `Authorization: Bearer <CRON_SECRET>`을 상수 시간 비교로 확인합니다

## 보안 헤더

두 앱의 `next.config.ts`가 CSP(`frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`를 붙이고 `X-Powered-By`를 끕니다. `script-src`까지 막는 전체 CSP는 Next 인라인 스크립트의 nonce가 모든 화면을 요청마다 렌더링하게 만들어 넣지 않았습니다(`docs/DEPLOYMENT.md`).

## 개인 정보

Sentry에는 사용자 정보·쿠키·헤더·쿼리 문자열·방문 기록을 보내지 않습니다(`docs/DEVELOPMENT.md`의 모니터링). 문자·메일 발송처럼 비용이 드는 기능은 넣지 않습니다.

## 데이터베이스

이미 적용된 마이그레이션은 고치거나 지우지 않고 새 파일로 더합니다. 운영 DB에 `drizzle-kit push`를 쓰지 않습니다.

## 의존성

`pnpm audit`로 확인하고 하위 의존성 취약점은 `pnpm-workspace.yaml` 설정으로 고칩니다. Dependabot PR은 ryushin01 커밋으로 다시 만들어 병합합니다(`.github/dependabot.yml`).
