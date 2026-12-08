// catalog 패키지의 Vitest 설정. 순수 TypeScript라 브라우저 흉내(jsdom) 없이 Node에서 돈다.
import { defineConfig } from "vitest/config";
import { coverage } from "../../vitest.coverage.ts";

export default defineConfig({
  // src 아래의 *.test.ts만 테스트로 보고, 커버리지는 줄·문장·함수·분기 모두 80% 이상이어야 한다.
  test: { include: ["src/**/*.test.ts"], coverage: coverage({ baseline: { lines: 80, statements: 80, functions: 80, branches: 80 } }) },
});
