import type { NextConfig } from "next";
import { withStaticDemo } from "../../scripts/static-demo/withStaticDemo.mjs";

/**
 * 모든 응답에 붙이는 보안 헤더. 다른 사이트가 화면을 iframe으로 겹쳐 누르게 하는 클릭재킹, MIME 추측, 주소 유출을 막는다.
 * Next의 인라인 스크립트 때문에 script-src까지 막는 전체 CSP는 넣지 않는다(nonce를 쓰면 모든 화면이 요청마다 렌더링된다).
 */
const securityHeaders = [
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
];

const nextConfig: NextConfig = {
  // next dev가 AGENTS.md에 영어 에이전트 안내 블록을 넣지 않게 합니다. 같은 내용은 AGENTS.md에 한국어로 적었습니다.
  agentRules: false,
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  transpilePackages: ["@mfg/catalog", "@mfg/gear-art", "@mfg/db", "@mfg/hooks"],
  // 데모 DB(PGlite, WASM)는 번들에 넣지 않고 설치한 패키지를 그대로 읽는다(번들하면 WASM 파일 경로가 깨진다).
  serverExternalPackages: ["@electric-sql/pglite"],
  // 공유 이미지(OG)에 쓰는 한글 글꼴 파일과, 데모 DB에 적용할 마이그레이션(시드 포함)을 모든 서버 함수에 넣는다(운영 DB에 닿지 않을 때 대신 쓰는 데모 DB).
  outputFileTracingIncludes: {
    "/**": ["../../packages/db/migrations/**/*"],
    "/product/[slug]/opengraph-image": ["./node_modules/pretendard/dist/public/static/Pretendard-Bold.otf"],
    "/opengraph-image": ["./node_modules/pretendard/dist/public/static/Pretendard-Bold.otf"],
    "/api/og/build": ["./node_modules/pretendard/dist/public/static/Pretendard-Bold.otf"],
    "/api/og/setup": ["./node_modules/pretendard/dist/public/static/Pretendard-Bold.otf"],
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

// MFG_STATIC_DEMO=1이면 서버 없이 Cloudflare Workers(정적 자산)에 올리는 브라우저 데모로 빌드한다(docs/deploy.md).
export default withStaticDemo(nextConfig);
