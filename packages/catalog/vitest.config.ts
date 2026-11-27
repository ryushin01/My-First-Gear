import { defineConfig } from "vitest/config";
import { coverage } from "../../vitest.coverage.ts";

// 상품·호환성·검색·동기화(도메인 계층) 전체가 로직 계층이다.
export default defineConfig({
  test: { include: ["src/**/*.test.ts"], coverage: coverage({ baseline: { lines: 80, statements: 80, functions: 80, branches: 80 } }) },
});
