// 로컬 글꼴을 빌드에 넣는 Next 함수
// 한글 글꼴: 글자 묶음별로 나눈 조각(unicode-range) 파일을 설치한 패키지에서 가져와 빌드에 함께 넣는다.
// 빌드·화면 모두 인터넷(Google Fonts) 없이 된다. 대체 글꼴 지표와 CSS 변수는 ./korean.css에 있다.
import localFont from "next/font/local";
// 본명조(제목)
import "@fontsource/noto-serif-kr/500.css";
// IBM Plex Sans KR(본문) 400·500
import "@fontsource/ibm-plex-sans-kr/400.css";
import "@fontsource/ibm-plex-sans-kr/500.css";
// 나눔고딕코딩(라벨)
import "@fontsource/nanum-gothic-coding/400.css";
// 대체 글꼴 지표와 한글 글꼴 CSS 변수
import "./korean.css";
/** 영문·숫자 제목·본문: 좁고 힘 있는 Teko(라틴만). 한글은 아래 한글 글꼴이 그림 */

const sansLatin = localFont({
  // 설치한 패키지의 Teko 파일 세 굵기(400·500·700)
  src: [
    { path: "../../../node_modules/@fontsource/teko/files/teko-latin-400-normal.woff2", weight: "400" },
    { path: "../../../node_modules/@fontsource/teko/files/teko-latin-500-normal.woff2", weight: "500" },
    { path: "../../../node_modules/@fontsource/teko/files/teko-latin-700-normal.woff2", weight: "700" },
  ],
  // CSS 변수 이름
  variable: "--ff-latin",
  // 글꼴이 로드되기 전 대체 글꼴 크기 보정 기준
  // Google Fonts의 라틴 조각과 같은 글자 범위에만 쓴다(next/font는 옵션에 글자 그대로의 값만 받는다).
  adjustFontFallback: "Arial",
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
    },
  ],
});
/** 라벨·숫자(영문): HUD 표시처럼 담백한 고정폭 */

const monoLatin = localFont({
  // IBM Plex Mono 두 굵기(400·500)
  src: [
    { path: "../../../node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2", weight: "400" },
    { path: "../../../node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2", weight: "500" },
  ],
  // CSS 변수 이름
  // Google Fonts의 라틴 조각과 같은 글자 범위에만 쓴다(next/font는 옵션에 글자 그대로의 값만 받는다).
  variable: "--ff-mono-latin",
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
    },
  ],
});
/**
 * 한글 글꼴(본명조 제목, IBM Plex Sans KR 본문, 나눔고딕코딩 라벨)은 조각 파일이라 화면에 쓰인 글자의 조각만 받는다.
 * 그래서 미리 받지 않는다. 굵기마다 조각별 @font-face 규칙이 100개 남짓 붙어 CSS가 커지므로, 한글은 쓰는 굵기만 둔다
 * (본문 400·500, 제목 500, 라벨 400. <strong>은 500을 굵게 합성).
 */

/** <html>에 붙일 글꼴 변수 클래스 이름(영문 두 글꼴) */
export const fontVariables = [sansLatin, monoLatin].map((font) => font.variable).join(" ");
