import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";
import { coverage } from "../../vitest.coverage.ts";

// 두 앱이 함께 쓰는 훅(유틸 계층) 전체가 로직 계층이다.
export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    include: ["src/**/*.test.{ts,tsx}"],
    coverage: coverage({ baseline: { lines: 80, statements: 80, functions: 80, branches: 80 } }),
  },
});
