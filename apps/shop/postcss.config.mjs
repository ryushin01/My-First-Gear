// 정적 데모 빌드(MFG_STATIC_DEMO=1, webpack)는 ES 모듈 플러그인을 바로 읽지 못해 감싼 파일을 쓴다.
const unocss = process.env.MFG_STATIC_DEMO === "1" ? "../../scripts/static-demo/unocss-postcss.cjs" : "@unocss/postcss";

const config = {
  plugins: {
    [unocss]: {},
  },
};

export default config;
