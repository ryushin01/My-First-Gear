// 정적 데모 빌드(webpack)용 UnoCSS PostCSS 플러그인. Next의 webpack 빌드는 플러그인을 require로 읽는데
// @unocss/postcss는 ES 모듈이라 기본 내보내기를 꺼내 넘긴다(Turbopack 서버 빌드는 그대로 @unocss/postcss를 씀).
/** 모듈을 불러오는 함수와 경로 합치기 */
const { createRequire } = require("node:module");
const { join } = require("node:path");

/** 앱 폴더의 package.json 기준으로 UnoCSS 플러그인을 찾아 읽는다. */
const plugin = createRequire(join(process.cwd(), "package.json"))("@unocss/postcss");
// ES 모듈이면 기본 내보내기를, 아니면 그대로 내보낸다.
module.exports = plugin.default ?? plugin;
