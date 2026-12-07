// 로고 이미지 시험
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BrandLogo } from "./BrandLogo";

describe("BrandLogo", () => {
  // 이미지 최적화 요청 없이 로고 파일을 그대로 가리킨다.
  it("이미지 최적화 요청 없이 로고 파일을 그대로 가리킨다", () => {
    render(<BrandLogo alt="My First Gear" size={36} className="sk-logo__mark" />);
    // 접근성 이름("My First Gear")으로 이미지를 찾는다.
    const logo = screen.getByRole("img", { name: "My First Gear" });
    // 로고 파일을 바로 가리키고
    expect(logo).toHaveAttribute("src", "/brand/logo.png");
    // Next 이미지 최적화 주소(/_next/image)를 거치지 않으며
    expect(logo.getAttribute("src")).not.toContain("/_next/image");
    // 받은 클래스 이름이 붙는다.
    expect(logo).toHaveClass("sk-logo__mark");
  });
});
