import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { describe, expect, it } from "vitest";
import { ArtViewer } from "./ArtViewer";

const rear = { id: "rear", label: "후면" };
const side = { id: "side", label: "측면" };
const detail = { id: "close-up", label: "세부" };

describe("상품 그림 여러 구도 보기", () => {
  it("구도가 대표 하나뿐이면(구도 수 0) 선택 버튼이 나오지 않는다", () => {
    render(<ArtViewer slug="bang-olufsen-a8" name="뱅앤올룹슨 A8" />);
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.queryByRole("group")).toBeNull();
    expect(screen.queryByRole("status")).toBeNull();
    expect(screen.getByRole("img", { name: "뱅앤올룹슨 A8 그림" })).toHaveAttribute("src", "/art/bang-olufsen-a8.svg");
  });

  it("더 있는 구도가 빈 목록이어도 선택 버튼이 나오지 않는다", () => {
    render(<ArtViewer slug="bang-olufsen-a8" name="뱅앤올룹슨 A8" views={[]} primaryLabel="앞면" />);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("구도가 2개면 대표가 먼저 눌려 있고, 다른 구도를 누르면 그림·alt·안내가 바뀐다", async () => {
    const user = userEvent.setup();
    render(<ArtViewer slug="phoenix-keyboard" name="피닉스 키보드" views={[rear]} primaryLabel="앞면" />);
    expect(screen.getByRole("group", { name: "그림 구도" })).toBeInTheDocument();
    const front = screen.getByRole("button", { name: "앞면" });
    const back = screen.getByRole("button", { name: "후면" });
    expect(front).toHaveAttribute("aria-pressed", "true");
    expect(back).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("img", { name: "피닉스 키보드 앞면" })).toHaveAttribute("src", "/art/phoenix-keyboard.svg");

    await user.click(back);
    expect(back).toHaveAttribute("aria-pressed", "true");
    expect(front).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("img", { name: "피닉스 키보드 후면" })).toHaveAttribute("src", "/art/phoenix-keyboard--rear.svg");
    expect(screen.getByRole("status")).toHaveTextContent("후면 구도를 보여 줍니다.");

    await user.click(front);
    expect(front).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("status")).toHaveTextContent("앞면 구도를 보여 줍니다.");
  });

  it("대표 이름을 안 정하면 '대표'로 보인다", () => {
    render(<ArtViewer slug="x" name="상품" views={[rear]} />);
    expect(screen.getByRole("button", { name: "대표" })).toHaveAttribute("aria-pressed", "true");
  });

  it("구도가 3개 이상이어도 버튼이 구도 수만큼 있고 하나만 눌려 있다", async () => {
    const user = userEvent.setup();
    render(<ArtViewer slug="x" name="상품" views={[rear, side, detail]} primaryLabel="앞면" />);
    const buttons = screen.getAllByRole("button");
    expect(buttons.map((b) => b.textContent)).toEqual(["앞면", "후면", "측면", "세부"]);
    await user.click(screen.getByRole("button", { name: "세부" }));
    expect(buttons.filter((b) => b.getAttribute("aria-pressed") === "true").map((b) => b.textContent)).toEqual(["세부"]);
    expect(screen.getByRole("img", { name: "상품 세부" })).toHaveAttribute("src", "/art/x--close-up.svg");
  });

  it("키보드(Tab, Enter)로 구도를 바꿀 수 있다", async () => {
    const user = userEvent.setup();
    render(<ArtViewer slug="x" name="상품" views={[rear, side]} primaryLabel="앞면" />);
    await user.tab();
    expect(screen.getByRole("button", { name: "앞면" })).toHaveFocus();
    await user.tab();
    await user.tab();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("button", { name: "측면" })).toHaveAttribute("aria-pressed", "true");
  });

  it.each([[[]], [[rear]], [[rear, side, detail]]])("접근성 검사(axe)를 통과한다(%j)", async (views) => {
    const { container } = render(<ArtViewer slug="x" name="상품" views={views} />);
    const results = await axe.run(container, { rules: { "color-contrast": { enabled: false } } });
    expect(results.violations).toEqual([]);
  });
});
