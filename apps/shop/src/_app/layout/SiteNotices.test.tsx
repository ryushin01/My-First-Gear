// 화면 위 안내(오프라인·데모 DB) 시험
// 상태 변화를 감싸는 act와 대기 도구
import { act, render, screen, waitFor } from "@testing-library/react";
// 접근성 자동 검사 도구(axe)
import axe from "axe-core";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SiteNotices } from "./SiteNotices";

/** 서버 응답(데모 여부)을 가짜 fetch로 정해 두는 도우미 */
function respond(body: unknown) {
  vi.spyOn(globalThis, "fetch").mockResolvedValue(Response.json(body));
}

// 시험마다 가짜를 되돌린다.
afterEach(() => vi.restoreAllMocks());

// 화면 위 안내
describe("화면 위 안내", () => {
  // 인터넷 연결이 끊기면 status로 알리고, 다시 연결되면 지운다.
  it("인터넷 연결이 끊기면 status로 알리고, 다시 연결되면 지운다", async () => {
    // 서버는 데모 DB가 아니라고 답하게 하고
    respond({ demo: false });
    // 처음에는 연결된 상태로 둔다.
    const onLine = vi.spyOn(navigator, "onLine", "get").mockReturnValue(true);
    const { container } = render(<SiteNotices />);
    // 안내 영역은 비어 있고
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    // 연결이 끊긴 것으로 바꾼 뒤 offline 이벤트를 보내면
    onLine.mockReturnValue(false);
    act(() => void window.dispatchEvent(new Event("offline")));
    // 안내 문구가 나타난다.
    expect(screen.getByRole("status")).toHaveTextContent("인터넷 연결이 끊겼습니다");
    // 접근성 위반이 없다.
    expect((await axe.run(container)).violations).toEqual([]);
    // 다시 연결되면
    onLine.mockReturnValue(true);
    act(() => void window.dispatchEvent(new Event("online")));
    // 안내가 지워진다.
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });

  // 서버가 데모 DB를 쓰면 데모 DB 안내와 초기화 안내를 보여 준다.
  it("서버가 데모 DB를 쓰면 데모 DB 안내와 초기화 안내를 보여 준다", async () => {
    respond({ demo: true });
    render(<SiteNotices />);
    // 보조 영역(complementary)이 이름과 문구와 함께 나타난다.
    expect(await screen.findByRole("complementary", { name: "데모 DB 안내" })).toHaveTextContent("처음 상태로 돌아갑니다");
  });

  // 설정한 DB를 쓰거나 상태를 알 수 없으면(이상한 응답, 연결 끊김) 데모 DB 안내를 보이지 않는다.
  it("설정한 DB를 쓰거나 상태를 알 수 없으면(이상한 응답, 연결 끊김) 데모 DB 안내를 보이지 않는다", async () => {
    // 모양이 틀린 응답이 와도
    respond({ demo: "yes" });
    render(<SiteNotices />);
    // 서버에 물어봤지만
    await waitFor(() => expect(fetch).toHaveBeenCalledWith("/api/demo-status", expect.objectContaining({ cache: "no-store" })));
    // 안내는 보이지 않는다.
    expect(screen.queryByRole("complementary", { name: "데모 DB 안내" })).not.toBeInTheDocument();
  });
});
