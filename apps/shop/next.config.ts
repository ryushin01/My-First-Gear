// Next 설정 타입
import type { NextConfig } from "next";
// 정적 데모 빌드 설정을 입히는 함수
import { withStaticDemo } from "../../scripts/static-demo/withStaticDemo.mjs";

/**
 * 모든 응답에 붙이는 보안 헤더. 다른 사이트가 화면을 iframe으로 겹쳐 누르게 하는 클릭재킹, MIME 추측, 주소 유출을 막는다.
 * Next의 인라인 스크립트 때문에 script-src까지 막는 전체 CSP는 넣지 않는다(nonce를 쓰면 모든 화면이 요청마다 렌더링된다).
 */
const securityHeaders = [
  // 다른 사이트가 이 화면을 프레임에 넣지 못하게 하고, 기준 주소·객체·폼 제출 대상을 제한한다.
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'" },
  // 구형 브라우저용 프레임 금지
  { key: "X-Frame-Options", value: "DENY" },
  // 파일 형식을 추측하지 못하게 한다.
  { key: "X-Content-Type-Options", value: "nosniff" },
  // 다른 사이트로 갈 때는 출처만 보낸다.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // 카메라·마이크·위치 등 기능을 끈다.
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
];

/**
 * Next 설정 본문
 * next dev가 AGENTS.md에 영어 에이전트 안내 블록을 넣지 않게 합니다. 같은 내용은 AGENTS.md에 한국어로 적었습니다.
 */
const nextConfig: NextConfig = {
  agentRules: false,
  // Cache Components: 화면을 정적 껍데기와 요청 때 채우는 부분으로 나눈다.
  cacheComponents: true,
  // 미리 불러오기도 부분 단위로 한다.
  partialPrefetching: true,
  // X-Powered-By 헤더를 보내지 않는다.
  poweredByHeader: false,
  // 작은 청크를 덜 합친다(기본 50000). 기본값에서는 같은 모듈이 라우트별 청크 여러 곳에 복제되어 번들 합계가 411kB였고, 10000으로 낮추면 328kB(gzip)다.
  experimental: { turbopackChunking: { minChunkSize: 10000 } },
  // 공유 패키지(TS 소스)를 앱 빌드에 함께 변환한다.
  // 데모 DB(PGlite, WASM)는 번들에 넣지 않고 설치한 패키지를 그대로 읽는다(번들하면 WASM 파일 경로가 깨진다).
  transpilePackages: ["@mfg/catalog", "@mfg/gear-art", "@mfg/db", "@mfg/hooks"],
  // 서버 번들에서 제외할 패키지
  // 공유 이미지(OG)에 쓰는 한글 글꼴 파일과, 데모 DB에 적용할 마이그레이션(시드 포함)을 모든 서버 함수에 넣는다(운영 DB에 닿지 않을 때 대신 쓰는 데모 DB).
  serverExternalPackages: ["@electric-sql/pglite"],
  outputFileTracingIncludes: {
    "/**": ["../../packages/db/migrations/**/*"],
    // 공유 이미지를 만드는 네 곳에는 한글 글꼴(Pretendard Bold)을 함께 넣는다.
    "/product/[slug]/opengraph-image": ["./node_modules/pretendard/dist/public/static/Pretendard-Bold.otf"],
    "/opengraph-image": ["./node_modules/pretendard/dist/public/static/Pretendard-Bold.otf"],
    "/api/og/build": ["./node_modules/pretendard/dist/public/static/Pretendard-Bold.otf"],
    "/api/og/setup": ["./node_modules/pretendard/dist/public/static/Pretendard-Bold.otf"],
  },
  // 모든 주소에 위 보안 헤더를 붙인다.
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

// MFG_STATIC_DEMO=1이면 서버 없이 Cloudflare Workers(정적 자산)에 올리는 브라우저 데모로 빌드한다(docs/deploy.md).
export default withStaticDemo(nextConfig);
