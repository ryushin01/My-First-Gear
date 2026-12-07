// 오류·성능 모니터링 시험
// 성능 지표 타입
import type { Metric } from "web-vitals";
import { afterEach, describe, expect, it, vi } from "vitest";

import { reportError, reportMetric } from "./index";

/** 등급만 바꿔 쓰는 가짜 성능 지표(LCP) */
const metric = (rating: Metric["rating"]): Metric => ({
  name: "LCP",
  value: 4200,
  rating,
  delta: 4200,
  id: "v1",
  navigationId: 1,
  entries: [],
  navigationType: "navigate",
});

// 모니터링
describe("monitoring", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  // DSN이 없으면 나쁜 지표와 오류를 오류 없이 넘긴다.
  it("DSN이 없으면 나쁜 지표와 오류를 오류 없이 넘긴다", () => {
    expect(() => reportMetric(metric("poor"))).not.toThrow();
    expect(() => reportError(new Error("x"))).not.toThrow();
  });

  // 개발 모드에서는 지표를 콘솔에 남긴다.
  it("개발 모드에서는 지표를 콘솔에 남긴다", () => {
    // 개발 모드로 두고
    vi.stubEnv("NODE_ENV", "development");
    // 콘솔 출력을 가로채
    const debug = vi.spyOn(console, "debug").mockImplementation(() => {});
    // 좋은 지표를 보고하면
    reportMetric(metric("good"));
    // 지표 이름·값·등급이 한 줄로 출력된다.
    expect(debug).toHaveBeenCalledWith(expect.stringContaining("LCP 4200.0 (good)"));
  });
});
