// 상품 판매 정보 행 시험
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { MerchRow } from "./MerchRow";

/** 저장 서버 액션을 가짜 함수로 바꿔 호출을 기록한다. */
const updateMerchAction = vi.fn();
// 모킹은 파일 맨 위로 끌어올려지므로 가짜 함수를 감싸서 넘긴다.
vi.mock("../api/actions", () => ({ updateMerchAction: (...args: unknown[]) => updateMerchAction(...args) }));

/** 시험에 쓸 상품 한 줄의 속성 */
const props = {
  productId: "p-ssd-002",
  name: "WD BLACK SN850X 1TB",
  brand: "Western Digital",
  category: "SSD",
  price: 139000,
  listPrice: null,
  stock: 64,
  featured: false,
  visible: true,
};

/** 표 안에 행을 그려 주는 도우미(행은 표 안에서만 올바른 HTML이다) */
function renderRow() {
  return render(
    <table>
      <tbody>
        <MerchRow {...props} />
      </tbody>
    </table>,
  );
}

// 상품 판매 정보 행
describe("MerchRow", () => {
  // 칸마다 상품 이름이 들어간 레이블을 단다.
  it("칸마다 상품 이름이 들어간 레이블을 단다", () => {
    renderRow();
    // 입력칸을 레이블로 찾고 현재 값을 확인한다.
    expect(screen.getByLabelText("WD BLACK SN850X 1TB 판매가")).toHaveValue("139000");
    // 노출 체크 상자는 이름으로 찾아 켜져 있는지 본다.
    expect(screen.getByRole("checkbox", { name: "WD BLACK SN850X 1TB 노출" })).toBeChecked();
    // 저장 버튼의 접근성 이름에 상품 이름이 들어 있다.
    expect(screen.getByRole("button", { name: /저장\s*:\s*WD BLACK SN850X 1TB/ })).toBeInTheDocument();
  });

  // 저장에 실패하면 입력한 값을 그대로 두고 안내한다.
  // 서버 액션은 네트워크를 거쳐 늦게 답한다. 안내 영역(role="status")은 처음부터 비어 있는 채로 있으므로,
  // 영역이 나타나기를 기다리지 말고 안내 문구가 들어오기를 기다려야 한다(CI에서 간헐적으로 실패하던 원인).
  it("저장에 실패하면 입력한 값을 그대로 두고 안내한다", async () => {
    // 50ms 늦게 실패 결과(입력값 포함)를 돌려주는 가짜 액션
    updateMerchAction.mockImplementation(async (_: unknown, data: FormData) => {
      await new Promise((resolve) => setTimeout(resolve, 50));
      return {
        ok: false,
        message: "정가는 판매가보다 커야 합니다.",
        values: Object.fromEntries(["price", "listPrice", "stock", "featured", "visible"].map((k) => [k, String(data.get(k) ?? "")])),
      };
    });
    // 행을 그리고
    renderRow();
    // 정가 칸에 판매가보다 작은 값을 입력해
    await userEvent.type(screen.getByLabelText("WD BLACK SN850X 1TB 정가"), "1000");
    // 저장을 누르면
    await userEvent.click(screen.getByRole("button", { name: /저장/ }));
    // 안내 문구가 나타날 때까지 기다린다.
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("정가는 판매가보다 커야 합니다."));
    // 입력한 값이 그대로 남아 있다.
    expect(screen.getByLabelText("WD BLACK SN850X 1TB 정가")).toHaveValue("1000");
  });

  // 저장 중에 빠르게 두 번 눌러도 한 번만 보낸다.
  it("저장 중에 빠르게 두 번 눌러도 한 번만 보낸다", async () => {
    // 답을 나중에 주려고 응답을 직접 끝낼 함수를 잡아 둔다.
    let finish!: (v: unknown) => void;
    updateMerchAction.mockReset();
    // 끝나지 않는 응답을 돌려주는 가짜 액션
    updateMerchAction.mockImplementation(() => new Promise((resolve) => (finish = resolve)));
    renderRow();
    const button = screen.getByRole("button", { name: /저장/ });
    // 빠르게 두 번 누르면
    await userEvent.dblClick(button);
    // 액션은 한 번만 불린다.
    expect(updateMerchAction).toHaveBeenCalledTimes(1);
    // 시험이 끝나기 전에 응답을 마무리한다.
    finish({ ok: true, message: "저장했습니다." });
  });
});
