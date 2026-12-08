/**
 * 정적 데모 빌드에서 소스를 브라우저용으로 바꾼다(줄 수는 그대로 둠).
 * - "use server"·"use cache" 지시어를 지워 서버 액션 본문은 브라우저에서 그대로 돌고, 캐시 함수는 보통 함수가 된다.
 * - 서버 전용 모듈(next/headers·next/cache·next/server·server-only) 가져오기를 대역 모듈 이름으로 바꾼다.
 * (Next 컴파일러가 클라이언트 번들에서 이 이름들을 막으므로 별칭만으로는 부족하다)
 * 대역 모듈로 바꿀 서버 전용 모듈 이름들
 */
const SHIMMED = ["next/headers", "next/cache", "next/server", "server-only", "node:crypto"];

/**
 * 정적 내보내기는 GET 라우트(robots·sitemap·피드·OG 이미지 등)가 정적임을 밝혀야 한다.
 * 서버 빌드의 Cache Components는 이 설정을 받지 않으므로 데모 빌드에서만 붙인다.
 * 이런 라우트 파일을 알아보는 정규식
 */
const ROUTE_FILE = /[\\/]app[\\/](?:.*[\\/])?(?:route|robots|sitemap|manifest|opengraph-image|twitter-image|icon|apple-icon)\.tsx?$/;

// webpack 로더: 파일 내용(source)을 받아 바꾼 내용을 돌려준다.
module.exports = function stripDirectives(source) {
  // "use server"·"use cache" 줄을 지운다(줄 수는 유지하려고 빈 줄로 남긴다).
  let out = source.replace(/^(\s*)(["'])use (server|cache)\2;?[ \t]*$/gm, "$1");
  // 서버 전용 모듈을 가져오는 문자열마다
  for (const name of SHIMMED) {
    // 대역 모듈 이름으로 바꾼다.
    out = out.replaceAll(`"${name}"`, `"mfg-demo-shim/${name}"`);
  }
  // 라우트 파일이고 이미 dynamic을 정하지 않았으면 끝에 정적 라우트 설정을 덧붙인다.
  if (ROUTE_FILE.test(this.resourcePath) && !/export const dynamic\b/.test(out)) out += '\nexport const dynamic = "force-static";\n';
  // 바꾼 내용을 돌려준다.
  return out;
};
