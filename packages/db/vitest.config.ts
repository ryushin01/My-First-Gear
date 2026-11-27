import { defineConfig } from "vitest/config";
import { coverage } from "../../vitest.coverage.ts";

// 스키마·질의·데모 DB(데이터·API 처리 계층) 전체가 로직 계층이다.
export default defineConfig({
  test: { include: ["src/**/*.test.ts"], coverage: coverage({ baseline: { lines: 80, statements: 80, functions: 80, branches: 80 } }) },
});
