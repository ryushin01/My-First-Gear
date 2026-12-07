// useClientRender 테스트. 정적 데모에서 "서버 컴포넌트 대신 브라우저가 그리는" 훅이 제대로 다시 그리는지 본다.
import { act, render, screen } from "@testing-library/react";
import { Component, type ReactNode } from "react";
import { expect, it, vi } from "vitest";
import { DEMO_CHANGE_EVENT, useClientRender } from "./useClientRender";

/** 훅을 쓰는 작은 화면. 첫 결과가 오기 전(undefined)에는 "불러오는 중"을 보인다. */
function View({ load, id }: { load: () => Promise<ReactNode>; id: string }) {
  return <>{useClientRender(load, id) ?? <p>불러오는 중</p>}</>;
}

/**
 * 오류 경계(Error Boundary). 자식이 렌더 중에 던진 오류를 잡아 대신 role="alert" 문구를 그린다.
 * 오류 경계는 아직 함수 컴포넌트로 만들 수 없어 클래스 컴포넌트로 쓴다.
 */
class Boundary extends Component<{ children: ReactNode }, { message: string | null }> {
  state = { message: null };
  // 자식이 던지면 React가 부른다. 돌려준 객체가 새 state가 된다.
  static getDerivedStateFromError(error: Error) {
    return { message: error.message };
  }
  render() {
    return this.state.message ? <p role="alert">{this.state.message}</p> : this.props.children;
  }
}

// 처음 그리기 → 데모 변경 이벤트 → key 변경, 세 번 모두 load가 다시 불려야 한다.
it("비동기로 만든 화면을 그리고, 데모 데이터 변경 이벤트와 key 변경에 맞춰 다시 그린다", async () => {
  let count = 0;
  // 불릴 때마다 숫자가 하나씩 늘어나는 가짜 load. 몇 번 불렸는지 화면 글자로 확인한다.
  const load = vi.fn(async () => <p>{`주문 ${++count}건`}</p>);
  const { rerender } = render(<View load={load} id="a" />);
  // 비동기 결과가 오기 전에는 대체 문구가 보여야 한다.
  expect(screen.getByText("불러오는 중")).toBeTruthy();
  // findBy...는 나타날 때까지 기다린다(비동기 결과용). getBy...는 바로 찾는다.
  expect(await screen.findByText("주문 1건")).toBeTruthy();
  // act로 감싸야 이벤트 뒤의 상태 갱신이 모두 끝난 다음에 확인한다.
  await act(async () => void window.dispatchEvent(new Event(DEMO_CHANGE_EVENT)));
  expect(await screen.findByText("주문 2건")).toBeTruthy();
  // key를 a → b로 바꿔 다시 그리면 load가 한 번 더 불려야 한다.
  rerender(<View load={load} id="b" />);
  expect(await screen.findByText("주문 3건")).toBeTruthy();
});

// load가 거부되면 훅이 렌더 중에 그 오류를 다시 던져 가장 가까운 오류 경계가 받아야 한다.
it("그리다 난 오류는 렌더링 중에 다시 던져 경계가 처리한다", async () => {
  // React가 잡힌 오류를 콘솔에 찍으므로 테스트 출력에서 조용히 시킨다.
  vi.spyOn(console, "error").mockImplementation(() => {});
  render(
    <Boundary>
      <View load={async () => Promise.reject(new Error("DB를 열지 못했습니다"))} id="a" />
    </Boundary>,
  );
  expect((await screen.findByRole("alert")).textContent).toBe("DB를 열지 못했습니다");
});

// 화면이 사라진 뒤(unmount)에 끝난 결과로 상태를 바꾸면 안 된다(경고·메모리 누수의 원인).
it("화면을 떠난 뒤 끝난 결과는 버린다", async () => {
  // resolve 함수를 밖으로 꺼내 두었다가, 화면을 지운 다음에 결과를 보낸다.
  let finish: (node: ReactNode) => void = () => {};
  const { unmount } = render(<View load={() => new Promise((resolve) => (finish = resolve))} id="a" />);
  unmount();
  await act(async () => finish(<p>늦은 결과</p>));
  expect(screen.queryByText("늦은 결과")).toBeNull();
});
