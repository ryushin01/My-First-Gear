// React 컴포넌트 변환 플러그인
import react from "@vitejs/plugin-react";
// 경로를 파일 주소로 바꾸는 함수
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";
// 저장소 공통 커버리지 설정 함수
import { coverage } from "../../vitest.coverage.ts";
/** 1.9.2에서 잰 전체 커버리지(내림). 떨어지지 않게 하는 기준선이다. */

const BASELINE = { lines: 40, statements: 39, functions: 41, branches: 29 };

export default defineConfig({
  plugins: [react()],
  // "@"를 src 폴더로 풀어 앱 코드의 가져오기 별칭과 맞춘다.
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: {
    // 브라우저 환경을 흉내 내는 jsdom에서 돌린다.
    environment: "jsdom",
    // src 아래 *.test.ts(x)만 시험한다.
    include: ["src/**/*.test.{ts,tsx}"],
    // 시험 전에 공통 준비 파일을 실행한다.
    // Node 26의 실험 기능인 전역 localStorage가 jsdom의 저장소를 가리지 않게 끈다.
    setupFiles: ["./vitest.setup.ts"],
    // 로직 계층: 상태·규칙(model), 유틸(shared/lib, 공유 이미지 그림 og/render*는 화면이라 뺌)은 80% 이상.
    // 화면(ui)·서버 액션(api)은 E2E가 함께 검사하므로 전체는 기준선만 둔다.
    execArgv: ["--no-experimental-webstorage"],
    coverage: coverage({
      baseline: BASELINE,
      logic: ["src/**/model/**", "src/shared/lib/*.ts", "src/shared/lib/{art,server,share-undo}/**", "src/shared/lib/og/sharePage.ts"],
    }),
  },
});
