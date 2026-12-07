// 홈의 조립 장면 시험
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AssemblySequence } from "./AssemblySequence";

// 조립 장면
describe("AssemblySequence", () => {
  // 제목과 조립 단계 네 개를 순서 목록으로 보여 준다.
  it("제목과 조립 단계 네 개를 순서 목록으로 보여 준다", () => {
    render(<AssemblySequence />);
    // 이름으로 구역을 찾고
    const section = screen.getByRole("region", { name: /한 대의 PC가 되기까지/ });
    // 그 안의 목록 항목이
    const steps = within(section).getAllByRole("listitem");
    // 네 개이며
    expect(steps).toHaveLength(4);
    // 첫 단계는 메인보드와 CPU다.
    expect(steps[0]).toHaveTextContent("메인보드와 CPU");
  });

  // 움직이는 부품 그림은 보조기기에서 숨기고, 부품마다 시작 지점을 둔다.
  it("움직이는 부품 그림은 보조기기에서 숨기고, 부품마다 시작 지점을 둔다", () => {
    const { container } = render(<AssemblySequence />);
    // 그림 영역은
    const figure = container.querySelector(".assembly-figure");
    // 보조기기에서 숨겨져 있고
    expect(figure).toHaveAttribute("aria-hidden", "true");
    // 부품들이
    // 메인보드, CPU, 메모리 4, SSD 3, M.2 방열판, 라디에이터, 펌프, 라이저, 거치대, 그래픽카드, 파워
    const parts = figure?.querySelectorAll<SVGGElement>(".assembly-part") ?? [];
    // 모두 16개이며
    expect(parts).toHaveLength(16);
    // 각 부품에 시작 위치 값(--s, 퍼센트)이 있다.
    parts.forEach((part) => expect(part.style.getPropertyValue("--s")).toMatch(/%$/));
  });
});
