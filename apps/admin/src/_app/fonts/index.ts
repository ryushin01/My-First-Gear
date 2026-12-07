// 로컬 글꼴을 빌드에 넣는 Next 함수
// 한글 글꼴: 글자 묶음별로 나눈 조각(unicode-range) 파일을 설치한 패키지에서 가져와 빌드에 함께 넣는다.
// 빌드·화면 모두 인터넷(Google Fonts) 없이 된다. 대체 글꼴 지표와 CSS 변수는 ./korean.css에 있다.
import localFont from "next/font/local";
// 굵기별 CSS(300·400·500·700)
import "@fontsource/noto-sans-kr/300.css";
import "@fontsource/noto-sans-kr/400.css";
import "@fontsource/noto-sans-kr/500.css";
import "@fontsource/noto-sans-kr/700.css";
// 대체 글꼴 지표와 --ff-ko 변수
import "./korean.css";

/** 영문 라벨·버튼·숫자: 둥글고 넓은 Lexend(가변 글꼴 하나로 300·400·500·700을 모두 쓴다). Google Fonts의 라틴 조각과 같은 글자 범위에만 쓴다. */
const latin = localFont({
  // 설치한 패키지의 라틴 가변 글꼴 파일
  src: "../../../node_modules/@fontsource-variable/lexend/files/lexend-latin-wght-normal.woff2",
  // 100부터 900까지 굵기를 한 파일로 처리
  weight: "100 900",
  // CSS 변수 이름
  variable: "--ff-latin",
  declarations: [
    {
      // 라틴 글자 범위에서만 이 글꼴을 쓰게 한다.
      prop: "unicode-range",
      value:
        "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
    },
  ],
});

/** 한글 본문·제목은 Noto Sans KR(./korean.css의 --ff-ko). 조각 파일이라 화면에 쓰인 글자의 조각만 받으므로 미리 받지 않는다. */
/** <html>에 붙일 글꼴 변수 클래스 이름 */
export const fontVariables = latin.variable;
