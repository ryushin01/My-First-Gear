// UnoCSS 설정: 쇼핑몰의 색, 글꼴, 모서리, 자주 쓰는 묶음 클래스를 정한다.
// 설정 함수와 Tailwind 4 호환 프리셋
import { defineConfig, presetWind4 } from "unocss";

export default defineConfig({
  // 클래스를 찾을 파일 범위
  content: {
    filesystem: ["app/**/*.{ts,tsx}", "src/**/*.{ts,tsx}"],
  },
  // 기본 초기화(reset) 스타일을 켠다.
  presets: [presetWind4({ preflights: { reset: true } })],
  theme: {
    // 색 이름: 바탕, 브랜드 빨강, 글자, 보조 글자, 라벨, RGB 포인트
    colors: {
      // 바탕색 세 단계
      ink: { DEFAULT: "#0a0a0a", deep: "#050505", soft: "#161616" },
      // 브랜드 빨강
      // 화면 글자: 레퍼런스처럼 색이 치우치지 않은 흰색
      brand: "#ff3131",
      cream: "#f5f5f2",
      // 보조 글자 두 단계
      mute: { 100: "#dcdcd7", 200: "#bbbbbb" },
      // 라벨 글자(반투명 흰색)
      label: "#ffffffbf",
      // RGB 포인트색(빨강·파랑)
      rgb: { red: "#ff2846", blue: "#2896ff" },
    },
    // 글꼴: 아래 변수는 _app/fonts에서 만든다.
    // 큰 제목: 영문 Teko, 한글 본명조. 대체 글꼴도 명조 계열
    font: {
      display: "var(--ff-latin), var(--ff-display-ko), 'AppleMyungjo', 'Batang', 'Noto Serif CJK KR', serif",
      // 라벨·숫자: 영문 IBM Plex Mono, 한글 나눔고딕코딩
      mono: "var(--ff-mono-latin), var(--ff-mono), ui-monospace, 'SF Mono', Menlo, Consolas, D2Coding, monospace",
      // 본문: 영문 글꼴과 한글 고딕
      sans: "var(--ff-latin), var(--ff-sans), 'Apple SD Gothic Neo', 'Malgun Gothic', 'Noto Sans CJK KR', system-ui, sans-serif",
      // HUD 상자처럼 각지게: 둥근 모서리 단계를 모두 0으로 둔다(rounded-full은 그대로 원)
    },
    radius: {
      DEFAULT: "0px",
      xs: "0px",
      sm: "0px",
      md: "0px",
      lg: "0px",
      xl: "0px",
      "2xl": "0px",
      "3xl": "0px",
      "4xl": "0px",
    },
  },
  // 자주 쓰는 클래스 묶음
  shortcuts: {
    // 작은 대문자 라벨
    // 흰 바탕에 검은 글자로 뒤집은 HUD 표시
    "mono-label": "font-mono uppercase text-xs tracking-wide text-label",
    "hud-tag": "inline-block bg-cream px-1.5 font-mono text-xs uppercase leading-5 tracking-wide text-ink",
  },
});
