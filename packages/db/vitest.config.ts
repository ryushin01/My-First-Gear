// db 패키지의 Vitest 설정. 스키마·질의·데모 DB(데이터·API 처리 계층) 전체가 로직 계층이다.
import { defineConfig } from "vitest/config";
import { coverage } from "../../vitest.coverage.ts";

export default defineConfig({
  // src 아래 *.test.ts만 테스트하고, 줄·문장·함수·분기 커버리지 80% 이상이 기준이다.
  test: { include: ["src/**/*.test.ts"], coverage: coverage({ baseline: { lines: 80, statements: 80, functions: 80, branches: 80 } }) },
});
