// hooks 패키지의 Vitest(단위 테스트 도구) 설정.
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";
import { coverage } from "../../vitest.coverage.ts";

export default defineConfig({
  // JSX가 든 테스트(.tsx)를 변환하는 React 플러그인.
  plugins: [react()],
  test: {
    // jsdom: Node 안에서 흉내 낸 브라우저(document, window). 훅·컴포넌트를 화면 없이 그려 볼 수 있다.
    environment: "jsdom",
    // src 아래의 *.test.ts·*.test.tsx만 테스트로 본다.
    include: ["src/**/*.test.{ts,tsx}"],
    // 커버리지(테스트가 지나간 코드 비율) 기준. 이 패키지는 줄·문장·함수·분기 모두 80% 이상이어야 통과한다.
    coverage: coverage({ baseline: { lines: 80, statements: 80, functions: 80, branches: 80 } }),
  },
});
