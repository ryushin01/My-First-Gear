// 선택 상자 시험
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Select } from "./Select";

// 선택 상자
describe("Select", () => {
  // 기본 화살표를 끄고 꾸밈 화살표를 보조기기에서 숨긴 채 레이블과 연결된다.
  it("기본 화살표를 끄고 꾸밈 화살표를 보조기기에서 숨긴 채 레이블과 연결된다", () => {
    // 레이블과 선택 상자를 함께 그린다.
    const { container } = render(
      <>
        <label htmlFor="sort">정렬</label>
        <Select id="sort" defaultValue="b" className="border">
          <option value="a">가</option>
          <option value="b">나</option>
        </Select>
      </>,
    );
    // 레이블 이름으로 선택 상자를 찾고
    const select = screen.getByRole("combobox", { name: "정렬" });
    // 기본값이 선택되어 있으며
    expect(select).toHaveValue("b");
    // 브라우저 기본 화살표는 꺼져 있고
    expect(select.className).toContain("appearance-none");
    // 꾸밈 화살표 그림은 보조기기에서 숨겨져 있다.
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });

  // 안쪽 여백에 맞춰 화살표를 같은 간격에 둔다.
  it("안쪽 여백에 맞춰 화살표를 같은 간격에 둔다", () => {
    // 여백 크기(md)를 주면
    const { container } = render(
      <Select inset="md" aria-label="유형">
        <option>가</option>
      </Select>,
    );
    // 왼쪽 안쪽 여백이 정해지고
    expect(screen.getByRole("combobox").className).toContain("pl-3");
    // 화살표가 그에 맞는 위치에 놓인다.
    expect(container.querySelector("svg")?.getAttribute("class")).toContain("right-[13px]");
  });
});
