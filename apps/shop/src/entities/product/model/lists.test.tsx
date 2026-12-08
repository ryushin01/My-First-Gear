// 비교 목록과 최근 본 상품 시험
import { act, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { clearCompare, COMPARE_MAX, recordRecent, toggleCompare, useCompareList, useRecentList } from "./lists";

/** 두 목록을 글자로 보여 주는 시험용 컴포넌트 */
function Lists() {
  return (
    <>
      <p>비교: {useCompareList().join(",")}</p>
      <p>최근: {useRecentList().join(",")}</p>
    </>
  );
}

// 비교 목록과 최근 본 상품
describe("비교 목록과 최근 본 상품", () => {
  // 비교 목록은 넣고 빼며, 최대 개수가 차면 더 넣지 못한다.
  it(`비교 목록은 넣고 빼며, ${COMPARE_MAX}개가 차면 더 넣지 못한다`, () => {
    render(<Lists />);
    // 최대 개수까지 담으면 모두 성공(true)하고
    act(() => {
      for (let i = 1; i <= COMPARE_MAX; i++) expect(toggleCompare(`p${i}`)).toBe(true);
    });
    // 하나 더 담으면 거절(false)된다.
    expect(toggleCompare("p-넘침")).toBe(false);
    // 목록에 담은 순서대로 보인다.
    expect(screen.getByText(/^비교:/)).toHaveTextContent("비교: p1,p2,p3,p4");
    // 하나를 빼면(토글) 나머지만 남는다.
    act(() => void toggleCompare("p2"));
    expect(screen.getByText(/^비교:/)).toHaveTextContent("비교: p1,p3,p4");
    // 모두 비우면 빈 목록이다.
    act(() => clearCompare());
    expect(screen.getByText(/^비교:/)).toHaveTextContent(/^비교:$/);
  });

  // 최근 본 상품은 최근 것이 앞이고, 같은 상품은 한 번만, 최대 8개
  it("최근 본 상품은 최근 것이 앞이고, 같은 상품은 한 번만, 최대 8개", () => {
    render(<Lists />);
    // 9개를 차례로 보고 5번을 다시 보면
    act(() => {
      for (let i = 1; i <= 9; i++) recordRecent(`p${i}`);
      recordRecent("p5");
    });
    // 5번이 맨 앞으로 오고 같은 상품은 하나뿐이며 가장 오래된 것은 밀려난다(8개).
    expect(screen.getByText(/^최근:/)).toHaveTextContent("최근: p5,p9,p8,p7,p6,p4,p3,p2");
  });
});
