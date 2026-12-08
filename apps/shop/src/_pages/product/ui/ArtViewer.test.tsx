// 상품 그림 갤러리(여러 구도) 시험
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { describe, expect, it } from "vitest";
import { ArtViewer } from "./ArtViewer";

/** 시험에 쓸 구도(후면, 측면, 세부) */
const rear = { id: "rear", label: "후면" };
const side = { id: "side", label: "측면" };
const detail = { id: "close-up", label: "세부" };

describe("상품 그림 갤러리(여러 구도)", () => {
  // 구도가 대표 하나뿐이면(구도 수 0) 큰 그림만 있고 썸네일 줄이 없다.
  it("구도가 대표 하나뿐이면(구도 수 0) 큰 그림만 있고 썸네일 줄이 없다", () => {
    render(<ArtViewer slug="bang-olufsen-a8" name="뱅앤올룹슨 A8" />);
    // 버튼·묶음·알림이 없고
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.queryByRole("group")).toBeNull();
    expect(screen.queryByRole("status")).toBeNull();
    // 그림은 하나이며 설명과 파일 주소가 대표 그림이다.
    expect(screen.getAllByRole("img")).toHaveLength(1);
    expect(screen.getByRole("img", { name: "뱅앤올룹슨 A8 그림" })).toHaveAttribute("src", "/art/bang-olufsen-a8.svg");
  });

  // 더 있는 구도가 빈 목록이어도 썸네일 줄이 없다.
  it("더 있는 구도가 빈 목록이어도 썸네일 줄이 없다", () => {
    render(<ArtViewer slug="bang-olufsen-a8" name="뱅앤올룹슨 A8" views={[]} primaryLabel="앞면" />);
    expect(screen.queryByRole("button")).toBeNull();
  });

  // 구도가 2개면 구도마다 썸네일 버튼이 있고 대표가 먼저 선택돼 있다.
  it("구도가 2개면 구도마다 썸네일 버튼이 있고 대표가 먼저 선택돼 있다", async () => {
    const user = userEvent.setup();
    render(<ArtViewer slug="phoenix-keyboard" name="피닉스 키보드" views={[rear]} primaryLabel="앞면" />);
    // 이름을 가진 구도 묶음 안에서
    const group = screen.getByRole("group", { name: "그림 구도" });
    const front = within(group).getByRole("button", { name: "피닉스 키보드 앞면 보기" });
    const back = within(group).getByRole("button", { name: "피닉스 키보드 후면 보기" });
    // 대표 버튼이 눌림 상태이고 후면은 아니다.
    expect(front).toHaveAttribute("aria-pressed", "true");
    // 큰 그림 하나 + 썸네일 2개(썸네일은 그 구도의 실제 그림 파일을 지연 로딩, 고정 크기)
    expect(back).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("img", { name: "피닉스 키보드 앞면" })).toHaveAttribute("src", "/art/phoenix-keyboard.svg");
    const thumbs = group.querySelectorAll("img");
    expect([...thumbs].map((img) => img.getAttribute("src"))).toEqual(["/art/phoenix-keyboard.svg", "/art/phoenix-keyboard--rear.svg"]);
    for (const img of thumbs) {
      expect(img).toHaveAttribute("loading", "lazy");
      expect(img).toHaveAttribute("width");
      expect(img).toHaveAttribute("height");
      expect(img).toHaveAttribute("alt", "");
    }

    // 후면을 누르면 후면이 눌림 상태가 되고 큰 그림과 안내 문구가 바뀐다.
    await user.click(back);
    expect(back).toHaveAttribute("aria-pressed", "true");
    expect(front).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("img", { name: "피닉스 키보드 후면" })).toHaveAttribute("src", "/art/phoenix-keyboard--rear.svg");
    expect(screen.getByRole("status")).toHaveTextContent("후면 그림을 보여 줍니다.");

    // 다시 앞면을 누르면 되돌아온다.
    await user.click(front);
    expect(front).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("status")).toHaveTextContent("앞면 그림을 보여 줍니다.");
  });

  // 대표 이름을 안 정하면 '대표'로 보인다.
  it("대표 이름을 안 정하면 '대표'로 보인다", () => {
    render(<ArtViewer slug="x" name="상품" views={[rear]} />);
    expect(screen.getByRole("button", { name: "상품 대표 보기" })).toHaveAttribute("aria-pressed", "true");
  });

  // 구도가 3개 이상이어도 썸네일이 구도 수만큼 있고 하나만 선택돼 있다.
  it("구도가 3개 이상이어도 썸네일이 구도 수만큼 있고 하나만 선택돼 있다", async () => {
    const user = userEvent.setup();
    render(<ArtViewer slug="x" name="상품" views={[rear, side, detail]} primaryLabel="앞면" />);
    const buttons = screen.getAllByRole("button");
    expect(buttons.map((b) => b.getAttribute("aria-label"))).toEqual(["상품 앞면 보기", "상품 후면 보기", "상품 측면 보기", "상품 세부 보기"]);
    await user.click(screen.getByRole("button", { name: "상품 세부 보기" }));
    expect(buttons.filter((b) => b.getAttribute("aria-pressed") === "true").map((b) => b.getAttribute("aria-label"))).toEqual(["상품 세부 보기"]);
    expect(screen.getByRole("img", { name: "상품 세부" })).toHaveAttribute("src", "/art/x--close-up.svg");
  });

  // 키보드: Tab으로 썸네일에 가고 Enter·Space로 고르며, 좌우 화살표로 썸네일 사이를 옮긴다.
  it("키보드: Tab으로 썸네일에 가고 Enter·Space로 고르며, 좌우 화살표로 썸네일 사이를 옮긴다", async () => {
    const user = userEvent.setup();
    render(<ArtViewer slug="x" name="상품" views={[rear, side]} primaryLabel="앞면" />);
    // Tab으로 첫 썸네일에 가고
    await user.tab();
    expect(screen.getByRole("button", { name: "상품 앞면 보기" })).toHaveFocus();
    // 오른쪽 화살표로 다음으로 옮기며(마지막에서 처음으로 이어짐)
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("button", { name: "상품 후면 보기" })).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("button", { name: "상품 측면 보기" })).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("button", { name: "상품 앞면 보기" })).toHaveFocus();
    // 왼쪽 화살표로 거꾸로 옮긴다.
    await user.keyboard("{ArrowLeft}");
    expect(screen.getByRole("button", { name: "상품 측면 보기" })).toHaveFocus();
    // Enter로 고르고
    await user.keyboard("{Enter}");
    expect(screen.getByRole("button", { name: "상품 측면 보기" })).toHaveAttribute("aria-pressed", "true");
    await user.keyboard("{ArrowLeft}");
    // Space로도 고른다.
    await user.keyboard(" ");
    expect(screen.getByRole("button", { name: "상품 후면 보기" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("img", { name: "상품 후면" })).toBeInTheDocument();
  });

  // 접근성 검사(axe)를 통과한다. 구도가 없을 때, 하나일 때, 셋일 때 모두 검사한다.
  it.each([[[]], [[rear]], [[rear, side, detail]]])("접근성 검사(axe)를 통과한다(%j)", async (views) => {
    const { container } = render(<ArtViewer slug="x" name="상품" views={views} />);
    const results = await axe.run(container, { rules: { "color-contrast": { enabled: false } } });
    expect(results.violations).toEqual([]);
  });
});
