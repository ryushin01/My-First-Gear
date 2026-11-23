import { Lexend, Noto_Sans_KR } from "next/font/google";

/** 영문 라벨·버튼·숫자: 둥글고 넓은 Lexend */
const latin = Lexend({
  weight: ["300", "400", "500", "700"],
  subsets: ["latin"],
  variable: "--ff-latin",
});

/** 한글 본문·제목: Noto Sans KR */
const korean = Noto_Sans_KR({
  weight: ["300", "400", "500", "700"],
  subsets: ["latin"],
  variable: "--ff-ko",
  preload: false,
});

export const fontVariables = `${latin.variable} ${korean.variable}`;
