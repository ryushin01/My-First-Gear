// PostCSS 설정: UnoCSS 플러그인으로 유틸리티 클래스를 CSS로 만든다.
/** 정적 데모 빌드(MFG_STATIC_DEMO=1, webpack)는 ES 모듈 플러그인을 바로 읽지 못해 감싼 파일을 쓴다. */
const unocss = process.env.MFG_STATIC_DEMO === "1" ? "../../scripts/static-demo/unocss-postcss.cjs" : "@unocss/postcss";

/** 사용할 플러그인과 그 옵션(옵션은 없음) */
const config = {
  plugins: {
    [unocss]: {},
  },
};

export default config;
