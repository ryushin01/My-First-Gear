// 정적 데모 빌드(webpack)용 UnoCSS PostCSS 플러그인. Next의 webpack 빌드는 플러그인을 require로 읽는데
// @unocss/postcss는 ES 모듈이라 기본 내보내기를 꺼내 넘긴다(Turbopack 서버 빌드는 그대로 @unocss/postcss를 씀).
const { createRequire } = require("node:module");
const { join } = require("node:path");

const plugin = createRequire(join(process.cwd(), "package.json"))("@unocss/postcss");
module.exports = plugin.default ?? plugin;
