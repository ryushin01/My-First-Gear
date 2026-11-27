import { act, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { clearCompare, COMPARE_MAX, recordRecent, toggleCompare, useCompareList, useRecentList } from "./lists";

function Lists() {
  return (
    <>
      <p>비교: {useCompareList().join(",")}</p>
      <p>최근: {useRecentList().join(",")}</p>
    </>
  );
}

describe("비교 목록과 최근 본 상품", () => {
  it(`비교 목록은 넣고 빼며, ${COMPARE_MAX}개가 차면 더 넣지 못한다`, () => {
    render(<Lists />);
    act(() => {
      for (let i = 1; i <= COMPARE_MAX; i++) expect(toggleCompare(`p${i}`)).toBe(true);
    });
    expect(toggleCompare("p-넘침")).toBe(false);
    expect(screen.getByText(/^비교:/)).toHaveTextContent("비교: p1,p2,p3,p4");
    act(() => void toggleCompare("p2"));
    expect(screen.getByText(/^비교:/)).toHaveTextContent("비교: p1,p3,p4");
    act(() => clearCompare());
    expect(screen.getByText(/^비교:/)).toHaveTextContent(/^비교:$/);
  });

  it("최근 본 상품은 최근 것이 앞이고, 같은 상품은 한 번만, 최대 8개", () => {
    render(<Lists />);
    act(() => {
      for (let i = 1; i <= 9; i++) recordRecent(`p${i}`);
      recordRecent("p5");
    });
    expect(screen.getByText(/^최근:/)).toHaveTextContent("최근: p5,p9,p8,p7,p6,p4,p3,p2");
  });
});
