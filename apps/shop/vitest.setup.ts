// 쇼핑몰 단위 시험 공통 준비
// toBeInTheDocument 같은 DOM 검사 함수 등록
import "@testing-library/jest-dom/vitest";
// 시험 뒤 화면을 치우는 함수
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// 시험이 끝날 때마다
afterEach(() => {
  // 그려 둔 화면을 치우고
  cleanup();
  // 고대비 표시 속성과
  document.documentElement.removeAttribute("data-bw");
  // 저장소 값을 지워 다음 시험에 영향을 주지 않게 한다.
  window.localStorage.clear();
});
