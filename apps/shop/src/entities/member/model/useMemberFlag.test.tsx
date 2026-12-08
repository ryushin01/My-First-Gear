// 회원 켜짐·꺼짐 값 훅 시험
import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useMemberFlag } from "./useMemberFlag";

/** 훅 결과를 "모름·켜짐·꺼짐"으로 보여 주는 시험용 컴포넌트 */
function Flag({ member, load }: { member: string | null; load: () => Promise<boolean | null> }) {
  const [value] = useMemberFlag(member, "p-1", load);
  return <p>{value === null ? "모름" : value ? "켜짐" : "꺼짐"}</p>;
}

// 시험마다 가짜를 되돌린다.
afterEach(() => vi.restoreAllMocks());

// 회원 켜짐·꺼짐 값 훅
describe("useMemberFlag", () => {
  // 로그인 전에는 서버에 묻지 않고 모르는 상태로 둔다.
  it("로그인 전에는 서버에 묻지 않고 모르는 상태로 둔다", () => {
    const load = vi.fn(async () => true);
    // 회원이 없으면
    render(<Flag member={null} load={load} />);
    // "모름"이고
    expect(screen.getByText("모름")).toBeInTheDocument();
    // 서버에 묻지 않는다.
    expect(load).not.toHaveBeenCalled();
  });

  // 회원이면 서버 값을 읽어 보여 준다.
  it("회원이면 서버 값을 읽어 보여 준다", async () => {
    render(<Flag member="김기어" load={async () => true} />);
    expect(await screen.findByText("켜짐")).toBeInTheDocument();
  });

  // 읽지 못하면 꺼짐으로 두어 다시 누를 수 있게 한다.
  it("읽지 못하면 꺼짐으로 두어 다시 누를 수 있게 한다", async () => {
    // 오류 로그는 가로챈다.
    vi.spyOn(console, "error").mockImplementation(() => {});
    // 읽기가 실패하면
    render(<Flag member="김기어" load={() => Promise.reject(new TypeError("Failed to fetch"))} />);
    // "꺼짐"이 된다.
    expect(await screen.findByText("꺼짐")).toBeInTheDocument();
  });

  // 서버 세션이 끝났으면(null) 회원 표시를 다시 읽게 알린다.
  it("서버 세션이 끝났으면(null) 회원 표시를 다시 읽게 알린다", async () => {
    // 회원 변경 이벤트를 받는 함수를 등록해 두고
    const changed = vi.fn();
    window.addEventListener("mfg:member", changed);
    // 서버가 null을 돌려주면
    render(<Flag member="김기어" load={async () => null} />);
    // 비동기 작업이 끝나기를 기다린 뒤
    await act(async () => {});
    // 이벤트가 발생했다.
    expect(changed).toHaveBeenCalled();
    window.removeEventListener("mfg:member", changed);
  });
});
