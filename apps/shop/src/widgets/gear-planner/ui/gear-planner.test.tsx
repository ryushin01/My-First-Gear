// 견적·셋업 플래너 위젯 시험: 칸, 상품 선택지, 고르기 대화 상자
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PickerDialog } from "./PickerDialog";
import { PlannerSlot } from "./PlannerSlot";
import { ProductOption } from "./ProductOption";

/** 시험용 상품(사양 네 개) */
const product = {
  id: "p1",
  slug: "test-keyboard",
  brand: "MFG",
  name: "테스트 키보드",
  price: 129000,
  stock: 3,
  art: { kind: "keyboard" },
  specs: [
    { label: "배열", value: "텐키리스" },
    { label: "스위치", value: "적축" },
    { label: "연결", value: "유선" },
    { label: "무게", value: "800g" },
  ],
} as unknown as Parameters<typeof ProductOption>[0]["product"];

// 플래너 칸
describe("PlannerSlot", () => {
  // 비어 있으면 안내 글과 고르기 버튼만 보이고, 선택 칸 표시를 붙인다.
  it("비어 있으면 안내 글과 고르기 버튼만 보이고, 선택 칸 표시를 붙인다", async () => {
    const onPick = vi.fn();
    render(
      <ol>
        <PlannerSlot
          index={0}
          label="키보드"
          optional
          product={undefined}
          emptyText="고르지 않음"
          issues={[]}
          errorPrefix="맞지 않음: "
          onPick={onPick}
          onClear={vi.fn()}
        />
      </ol>,
    );
    // 칸 라벨에 "선택"이 붙고
    expect(screen.getByText("[01 · 키보드] 선택")).toBeInTheDocument();
    // 안내 글이 보이고
    expect(screen.getByText("고르지 않음")).toBeInTheDocument();
    // 빼기 버튼은 없으며
    expect(screen.queryByRole("button", { name: "빼기: 키보드" })).not.toBeInTheDocument();
    // 고르기를 누르면
    await userEvent.click(screen.getByRole("button", { name: "고르기: 키보드" }));
    // 고르기 동작이 한 번 불린다.
    expect(onPick).toHaveBeenCalledOnce();
  });

  // 고른 상품과 호환성 문제를 보여 주고, 빼기를 누를 수 있다.
  it("고른 상품과 호환성 문제를 보여 주고, 빼기를 누를 수 있다", async () => {
    const onClear = vi.fn();
    render(
      <ol>
        <PlannerSlot
          index={1}
          label="CPU"
          product={product}
          emptyText="부품을 골라 주세요"
          // 오류 하나와 경고 하나가 있는 칸을 그리면
          issues={[
            { level: "error", message: "소켓이 다릅니다" },
            { level: "warning", message: "쿨러가 필요합니다" },
          ]}
          errorPrefix="호환 안 됨: "
          onPick={vi.fn()}
          onClear={onClear}
        />
      </ol>,
    );
    // 상품 이름이 보이고
    expect(screen.getByText("테스트 키보드")).toBeInTheDocument();
    // 오류는 접두어와 함께
    expect(screen.getByText("호환 안 됨: 소켓이 다릅니다")).toBeInTheDocument();
    // 경고는 "주의:"와 함께 보이며
    expect(screen.getByText("주의: 쿨러가 필요합니다")).toBeInTheDocument();
    // 버튼은 "바꾸기"가 된다.
    expect(screen.getByRole("button", { name: "바꾸기: CPU" })).toBeInTheDocument();
    // 빼기를 누르면
    await userEvent.click(screen.getByRole("button", { name: "빼기: CPU" }));
    // 빼기 동작이 불린다.
    expect(onClear).toHaveBeenCalledOnce();
  });
});

// 상품 선택지
describe("ProductOption", () => {
  // 상품 정보와 경고를 보여 주고, 누르면 상품 id를 넘긴다.
  it("상품 정보와 경고를 보여 주고, 누르면 상품 id를 넘긴다", async () => {
    const onSelect = vi.fn();
    render(<ProductOption product={product} warning="지금 견적과 호환되지 않습니다" onSelect={onSelect} />);
    // 사양 앞 세 개가 점으로 이어져 보이고
    expect(screen.getByText("텐키리스 · 적축 · 유선")).toBeInTheDocument();
    // 경고도 보이며
    expect(screen.getByText("지금 견적과 호환되지 않습니다")).toBeInTheDocument();
    // 누르면
    await userEvent.click(screen.getByRole("button"));
    // 상품 id가 넘어간다.
    expect(onSelect).toHaveBeenCalledWith("p1");
  });

  // 품절이면 누를 수 없다.
  it("품절이면 누를 수 없다", () => {
    render(<ProductOption product={{ ...product, stock: 0 }} onSelect={vi.fn()} />);
    expect(screen.getByRole("button")).toBeDisabled();
    expect(screen.getByText("품절")).toBeInTheDocument();
  });
});

// 고르기 대화 상자
// jsdom에는 showModal·close가 없어 열림 속성만 바꾸는 흉내를 둔다.
describe("PickerDialog", () => {
  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = vi.fn(function (this: HTMLDialogElement) {
      this.setAttribute("open", "");
    });
    HTMLDialogElement.prototype.close = vi.fn(function (this: HTMLDialogElement) {
      this.removeAttribute("open");
    });
  });
  afterEach(() => {
    // @ts-expect-error 흉내만 지운다.
    delete HTMLDialogElement.prototype.showModal;
    // @ts-expect-error 흉내만 지운다.
    delete HTMLDialogElement.prototype.close;
  });

  // open을 따라 모달로 열고 닫으며, 제목으로 이름이 붙는다.
  it("open을 따라 모달로 열고 닫으며, 제목으로 이름이 붙는다", async () => {
    const onClose = vi.fn();
    const { rerender } = render(
      <PickerDialog open={false} title="CPU 고르기" onClose={onClose}>
        <p>후보</p>
      </PickerDialog>,
    );
    // 닫혀 있으면 대화 상자가 보이지 않는다.
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    // 열면
    rerender(
      <PickerDialog open title="CPU 고르기" onClose={onClose}>
        <p>후보</p>
      </PickerDialog>,
    );
    // 제목으로 이름이 붙은 대화 상자가 보이고
    const dialog = screen.getByRole("dialog", { name: "CPU 고르기" });
    // 모달로 한 번 열렸으며
    expect(HTMLDialogElement.prototype.showModal).toHaveBeenCalledOnce();
    // 내용이 안에 있다.
    expect(dialog).toContainElement(screen.getByText("후보"));
    // 닫기를 누르면
    await userEvent.click(screen.getByRole("button", { name: "닫기" }));
    // 닫기 동작이 불린다.
    expect(onClose).toHaveBeenCalledOnce();

    // 다시 닫힌 상태로 그리면
    rerender(
      <PickerDialog open={false} title="CPU 고르기" onClose={onClose}>
        <p>후보</p>
      </PickerDialog>,
    );
    // 닫는 함수가 불리고
    expect(HTMLDialogElement.prototype.close).toHaveBeenCalledOnce();
    // 대화 상자가 사라진다.
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
