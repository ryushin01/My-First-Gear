/**
 * Vitest 커버리지(v8) 공통 설정. 각 패키지의 vitest.config가 가져다 쓴다.
 * - 로직 계층(도메인·유틸·API 처리)은 줄·문장·함수·분기 모두 80% 이상(LOGIC)
 * - 패키지 전체는 도입할 때(1.9.2) 잰 수치를 기준선으로 두어 떨어지지 않게 한다
 * 결과는 coverage/coverage-summary.json에 남고, CI가 표로 실행 요약에 적는다(scripts/coverage-summary.mjs).
 */
type Thresholds = { lines: number; statements: number; functions: number; branches: number };

export const LOGIC: Thresholds = { lines: 80, statements: 80, functions: 80, branches: 80 };

type CoverageConfig = {
  provider: "v8";
  include: string[];
  exclude: string[];
  reporter: string[];
  thresholds: Record<string, number | Thresholds>;
};

export function coverage({ baseline, logic = [] }: { baseline: Thresholds; logic?: string[] }): CoverageConfig {
  return {
    provider: "v8",
    include: ["src/**/*.{ts,tsx}"],
    exclude: ["src/**/*.test.{ts,tsx}", "src/**/*.d.ts"],
    reporter: ["text-summary", "json-summary"],
    thresholds: { ...baseline, ...Object.fromEntries(logic.map((glob) => [glob, LOGIC])) },
  };
}
