import { act, render, screen } from "@testing-library/react";
import { Component, type ReactNode } from "react";
import { expect, it, vi } from "vitest";
import { DEMO_CHANGE_EVENT, useClientRender } from "./useClientRender";

function View({ load, id }: { load: () => Promise<ReactNode>; id: string }) {
  return <>{useClientRender(load, id) ?? <p>불러오는 중</p>}</>;
}

class Boundary extends Component<{ children: ReactNode }, { message: string | null }> {
  state = { message: null };
  static getDerivedStateFromError(error: Error) {
    return { message: error.message };
  }
  render() {
    return this.state.message ? <p role="alert">{this.state.message}</p> : this.props.children;
  }
}

it("비동기로 만든 화면을 그리고, 데모 데이터 변경 이벤트와 key 변경에 맞춰 다시 그린다", async () => {
  let count = 0;
  const load = vi.fn(async () => <p>{`주문 ${++count}건`}</p>);
  const { rerender } = render(<View load={load} id="a" />);
  expect(screen.getByText("불러오는 중")).toBeTruthy();
  expect(await screen.findByText("주문 1건")).toBeTruthy();
  await act(async () => void window.dispatchEvent(new Event(DEMO_CHANGE_EVENT)));
  expect(await screen.findByText("주문 2건")).toBeTruthy();
  rerender(<View load={load} id="b" />);
  expect(await screen.findByText("주문 3건")).toBeTruthy();
});

it("그리다 난 오류는 렌더링 중에 다시 던져 경계가 처리한다", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  render(
    <Boundary>
      <View load={async () => Promise.reject(new Error("DB를 열지 못했습니다"))} id="a" />
    </Boundary>,
  );
  expect((await screen.findByRole("alert")).textContent).toBe("DB를 열지 못했습니다");
});

it("화면을 떠난 뒤 끝난 결과는 버린다", async () => {
  let finish: (node: ReactNode) => void = () => {};
  const { unmount } = render(<View load={() => new Promise((resolve) => (finish = resolve))} id="a" />);
  unmount();
  await act(async () => finish(<p>늦은 결과</p>));
  expect(screen.queryByText("늦은 결과")).toBeNull();
});
