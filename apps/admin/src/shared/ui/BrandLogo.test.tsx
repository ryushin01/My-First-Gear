import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BrandLogo } from "./BrandLogo";

describe("BrandLogo", () => {
  it("이미지 최적화 요청 없이 로고 파일을 그대로 가리킨다", () => {
    render(<BrandLogo alt="My First Gear" size={36} className="sk-logo__mark" />);
    const logo = screen.getByRole("img", { name: "My First Gear" });
    expect(logo).toHaveAttribute("src", "/brand/logo.png");
    expect(logo.getAttribute("src")).not.toContain("/_next/image");
    expect(logo).toHaveClass("sk-logo__mark");
  });
});
