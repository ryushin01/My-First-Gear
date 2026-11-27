import localFont from "next/font/local";
// 한글 글꼴: 글자 묶음별로 나눈 조각(unicode-range) 파일을 설치한 패키지에서 가져와 빌드에 함께 넣는다.
// 빌드·화면 모두 인터넷(Google Fonts) 없이 된다. 대체 글꼴 지표와 CSS 변수는 ./korean.css에 있다.
import "@fontsource/noto-serif-kr/500.css";
import "@fontsource/ibm-plex-sans-kr/400.css";
import "@fontsource/ibm-plex-sans-kr/500.css";
import "@fontsource/nanum-gothic-coding/400.css";
import "./korean.css";

/** 영문 큰 제목: 획 대비가 큰 디도네. 크게 쓸 때 가는 획이 살도록 광학 크기 축(opsz)이 있는 가변 글꼴을 쓴다. */
const displayLatin = localFont({
  src: "../../../node_modules/@fontsource-variable/bodoni-moda/files/bodoni-moda-latin-opsz-normal.woff2",
  weight: "400 900",
  variable: "--ff-display-latin",
  adjustFontFallback: "Times New Roman",
  // Google Fonts의 라틴 조각과 같은 글자 범위에만 쓴다(next/font는 옵션에 글자 그대로의 값만 받는다).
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
 * 한글 글꼴(본명조 제목, IBM Plex Sans KR 본문, 나눔고딕코딩 라벨)은 조각 파일이라 화면에 쓰인 글자의 조각만 받는다.
 * 그래서 미리 받지 않는다. 굵기마다 조각별 @font-face 규칙이 100개 남짓 붙어 CSS가 커지므로, 한글은 쓰는 굵기만 둔다
 * (본문 400·500, 제목 500, 라벨 400. <strong>은 500을 굵게 합성).
 */
export const fontVariables = [displayLatin, monoLatin].map((font) => font.variable).join(" ");
