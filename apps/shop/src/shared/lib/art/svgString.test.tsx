// SVG 글자 변환 시험
import { describe, expect, it } from "vitest";
import { GearArtSvg } from "@mfg/gear-art/server";
import { toSvgString } from "./svgString";

// 상품 그림 SVG 변환
describe("toSvgString", () => {
  // 상품 그림을 SVG 문자열로 바꾸고 카멜 속성을 SVG 속성으로 고친다.
  it("상품 그림을 SVG 문자열로 바꾸고 카멜 속성을 SVG 속성으로 고친다", () => {
    // CPU 그림을 글자로 바꾸면
    const svg = toSvgString(<GearArtSvg art={{ kind: "cpu", accent: "#ff3131" }} xmlns="http://www.w3.org/2000/svg" />);
    // <svg로 시작하고
    expect(svg.startsWith("<svg")).toBe(true);
    // 좌표계(viewBox)가 있고
    expect(svg).toContain('viewBox="0 0 200 200"');
    // strokeWidth가 stroke-width로 바뀌어 있으며
    expect(svg).toContain('stroke-width="2.5"');
    // 카멜 표기가 남아 있지 않고
    expect(svg).not.toContain("strokeWidth");
    // 장식 표시(aria-hidden)가 유지된다.
    expect(svg).toContain('aria-hidden="true"');
  });
});
