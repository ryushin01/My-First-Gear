// 홈의 테이프 캐러셀 시험
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { featuredProducts } from "@mfg/catalog";
import { TapeCarousel } from "./TapeCarousel";

// 추천 기어 캐러셀
describe("TapeCarousel", () => {
  // 추천 상품 네 개로 시험한다.
  const products = featuredProducts().slice(0, 4);

  // 화살표 키로 넘기고, 가운데 테이프만 초점을 받을 수 있다.
  it("화살표 키로 넘기고, 가운데 테이프만 초점을 받을 수 있다", async () => {
    render(<TapeCarousel products={products} />);
    // 이름으로 구역을 찾고
    const region = screen.getByRole("region", { name: "추천 기어" });
    // 캐러셀 역할임이 알려지며
    expect(region).toHaveAttribute("aria-roledescription", "carousel");
    // 가운데 상품만 링크로 보인다.
    // 숨긴 슬라이드의 링크는 접근성 트리에서 빠진다
    expect(screen.getByRole("link", { name: products[0].name })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: products[1].name })).not.toBeInTheDocument();

    // "다음" 버튼에서 오른쪽 화살표를 누르면
    screen.getByRole("button", { name: /다음/ }).focus();
    await userEvent.keyboard("{ArrowRight}");
    // 다음 상품이 가운데로 온다.
    expect(screen.getByRole("link", { name: products[1].name })).toBeInTheDocument();
    // 왼쪽 화살표를 두 번 누르면 처음을 지나 마지막 상품으로 돌아간다.
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
    expect(screen.getByRole("link", { name: products[3].name })).toBeInTheDocument();
  });

  // 캡션은 live region으로 바뀐 상품을 알린다.
  it("캡션은 live region으로 바뀐 상품을 알린다", async () => {
    render(<TapeCarousel products={products} />);
    // "다음"을 누르면
    await userEvent.click(screen.getByRole("button", { name: /다음/ }));
    // 알림 영역(aria-live)에
    const live = document.querySelector("[aria-live=polite]");
    // 다음 상품의 소개 문구가 들어간다.
    expect(live).toHaveTextContent(products[1].tagline);
  });

  // 옆 테이프를 누르면 그 테이프가 가운데로 온다(마우스 지름길).
  it("옆 테이프를 누르면 그 테이프가 가운데로 온다(마우스 지름길)", async () => {
    render(<TapeCarousel products={products} />);
    // 2번째 테이프를 눌러
    await userEvent.click(screen.getByLabelText(`2 / ${products.length}`));
    // 그 상품이 가운데로 온다.
    expect(screen.getByRole("link", { name: products[1].name })).toBeInTheDocument();
  });
});
