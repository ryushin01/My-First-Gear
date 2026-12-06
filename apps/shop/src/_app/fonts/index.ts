import localFont from "next/font/local";
// 한글 고정폭 라벨(나눔고딕코딩)은 글자 묶음 조각 파일을 설치한 패키지에서 가져와 빌드에 함께 넣는다.
// 빌드·화면 모두 인터넷(Google Fonts) 없이 된다. 대체 글꼴 지표와 CSS 변수는 ./korean.css에 있다.
import "@fontsource/nanum-gothic-coding/400.css";
import "./korean.css";

/** 영문·숫자 제목·본문: 좁고 힘 있는 Teko(라틴만) */
const sansLatin = localFont({
  src: [
    { path: "../../../node_modules/@fontsource/teko/files/teko-latin-400-normal.woff2", weight: "400" },
    { path: "../../../node_modules/@fontsource/teko/files/teko-latin-500-normal.woff2", weight: "500" },
    { path: "../../../node_modules/@fontsource/teko/files/teko-latin-700-normal.woff2", weight: "700" },
  ],
  variable: "--ff-sans-latin",
  adjustFontFallback: "Arial",
  // Google Fonts의 라틴 조각과 같은 글자 범위에만 쓴다(next/font는 옵션에 글자 그대로의 값만 받는다).
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
    },
  ],
});

/**
 * 한글 제목·본문: 넥슨 풋볼고딕(눈누, 웹 임베딩 허용·수정 금지라 받은 파일 그대로). 한글 글자에만 쓴다.
 * 본문은 300(Light), 큰 제목과 굵은 글자는 700(Bold).
 */
const sansKo = localFont({
  src: [
    { path: "./football-gothic/NEXONFootballGothicLA1.woff", weight: "300" },
    { path: "./football-gothic/NEXONFootballGothicBA1.woff", weight: "700" },
  ],
  variable: "--ff-sans-ko",
  adjustFontFallback: "Arial",
  declarations: [{ prop: "unicode-range", value: "U+1100-11FF, U+3130-318F, U+A960-A97F, U+AC00-D7A3, U+D7B0-D7FF" }],
});

/** 라벨·숫자(영문): HUD 표시처럼 담백한 고정폭 */
const monoLatin = localFont({
  src: [
    { path: "../../../node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2", weight: "400" },
    { path: "../../../node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2", weight: "500" },
  ],
  variable: "--ff-mono-latin",
  // Google Fonts의 라틴 조각과 같은 글자 범위에만 쓴다(next/font는 옵션에 글자 그대로의 값만 받는다).
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
    },
  ],
});

/**
 * 나눔고딕코딩(한글 라벨)은 조각 파일이라 화면에 쓰인 글자의 조각만 받는다. 굵기마다 조각별 @font-face 규칙이
 * 100개 남짓 붙어 CSS가 커지므로 쓰는 굵기(400)만 둔다.
 */
export const fontVariables = [sansLatin, sansKo, monoLatin].map((font) => font.variable).join(" ");
