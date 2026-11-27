import { act, render, screen, waitFor } from "@testing-library/react";
import axe from "axe-core";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SiteNotices } from "./SiteNotices";

function respond(body: unknown) {
  vi.spyOn(globalThis, "fetch").mockResolvedValue(Response.json(body));
}

afterEach(() => vi.restoreAllMocks());

describe("화면 위 안내", () => {
  it("인터넷 연결이 끊기면 status로 알리고, 다시 연결되면 지운다", async () => {
    respond({ demo: false });
    const onLine = vi.spyOn(navigator, "onLine", "get").mockReturnValue(true);
    const { container } = render(<SiteNotices />);
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    onLine.mockReturnValue(false);
    act(() => void window.dispatchEvent(new Event("offline")));
    expect(screen.getByRole("status")).toHaveTextContent("인터넷 연결이 끊겼습니다");
    expect((await axe.run(container)).violations).toEqual([]);
    onLine.mockReturnValue(true);
    act(() => void window.dispatchEvent(new Event("online")));
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });

  it("서버가 데모 DB를 쓰면 데모 DB 안내와 초기화 안내를 보여 준다", async () => {
    respond({ demo: true });
    render(<SiteNotices />);
    expect(await screen.findByRole("complementary", { name: "데모 DB 안내" })).toHaveTextContent("처음 상태로 돌아갑니다");
  });

  it("설정한 DB를 쓰거나 상태를 알 수 없으면(이상한 응답, 연결 끊김) 데모 DB 안내를 보이지 않는다", async () => {
    respond({ demo: "yes" });
    render(<SiteNotices />);
    await waitFor(() => expect(fetch).toHaveBeenCalledWith("/api/demo-status", expect.objectContaining({ cache: "no-store" })));
    expect(screen.queryByRole("complementary", { name: "데모 DB 안내" })).not.toBeInTheDocument();
  });
});
