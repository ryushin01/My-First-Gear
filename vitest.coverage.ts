/**
 * Vitest 커버리지(v8) 공통 설정. 각 패키지의 vitest.config가 가져다 쓴다.
 * - 로직 계층(도메인·유틸·API 처리)은 줄·문장·함수·분기 모두 80% 이상(LOGIC)
 * - 패키지 전체는 도입할 때(1.9.2) 잰 수치를 기준선으로 두어 떨어지지 않게 한다
 * 결과는 coverage/coverage-summary.json에 남고, CI가 표로 실행 요약에 적는다(scripts/coverage-summary.mjs).
 * 기준 수치 모양: 줄, 문장, 함수, 분기
 */
type Thresholds = { lines: number; statements: number; functions: number; branches: number };

/** 로직 계층 기준(모두 80%) */
export const LOGIC: Thresholds = { lines: 80, statements: 80, functions: 80, branches: 80 };

/** 커버리지 설정 모양 */
type CoverageConfig = {
  provider: "v8";
  include: string[];
  exclude: string[];
  reporter: string[];
  thresholds: Record<string, number | Thresholds>;
};

/** 커버리지 설정을 만든다. baseline은 전체 기준선, logic은 80%를 요구할 파일 패턴 목록이다. */
export function coverage({ baseline, logic = [] }: { baseline: Thresholds; logic?: string[] }): CoverageConfig {
  return {
    provider: "v8",
    // src 아래 TS 파일만 잰다.
    // *.demo.ts(x)는 정적 데모 빌드에서만 원래 파일 대신 들어가 브라우저에서 돈다(데모 E2E가 검사).
    include: ["src/**/*.{ts,tsx}"],
    exclude: ["src/**/*.test.{ts,tsx}", "src/**/*.d.ts", "src/**/*.demo.{ts,tsx}"],
    // 요약 글자와 JSON 요약 두 형식으로 낸다.
    reporter: ["text-summary", "json-summary"],
    // 전체 기준선에 로직 파일 패턴별 80%를 더한다.
    thresholds: { ...baseline, ...Object.fromEntries(logic.map((glob) => [glob, LOGIC])) },
  };
}
