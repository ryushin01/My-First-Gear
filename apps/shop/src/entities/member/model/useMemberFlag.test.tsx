import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useMemberFlag } from "./useMemberFlag";

function Flag({ member, load }: { member: string | null; load: () => Promise<boolean | null> }) {
  const [value] = useMemberFlag(member, "p-1", load);
  return <p>{value === null ? "모름" : value ? "켜짐" : "꺼짐"}</p>;
}

afterEach(() => vi.restoreAllMocks());

describe("useMemberFlag", () => {
  it("로그인 전에는 서버에 묻지 않고 모르는 상태로 둔다", () => {
    const load = vi.fn(async () => true);
    render(<Flag member={null} load={load} />);
    expect(screen.getByText("모름")).toBeInTheDocument();
    expect(load).not.toHaveBeenCalled();
  });

  it("회원이면 서버 값을 읽어 보여 준다", async () => {
    render(<Flag member="김기어" load={async () => true} />);
    expect(await screen.findByText("켜짐")).toBeInTheDocument();
  });

  it("읽지 못하면 꺼짐으로 두어 다시 누를 수 있게 한다", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    render(<Flag member="김기어" load={() => Promise.reject(new TypeError("Failed to fetch"))} />);
    expect(await screen.findByText("꺼짐")).toBeInTheDocument();
  });

  it("서버 세션이 끝났으면(null) 회원 표시를 다시 읽게 알린다", async () => {
    const changed = vi.fn();
    window.addEventListener("mfg:member", changed);
    render(<Flag member="김기어" load={async () => null} />);
    await act(async () => {});
    expect(changed).toHaveBeenCalled();
    window.removeEventListener("mfg:member", changed);
  });
});
