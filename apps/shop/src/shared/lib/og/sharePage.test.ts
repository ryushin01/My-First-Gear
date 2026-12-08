// 공유 주소 응답 시험
import { describe, expect, it, vi } from "vitest";

// 서버 전용 표시 모듈을 시험에서 쓸 수 있게 빈 것으로 바꾼다.
vi.mock("server-only", () => ({}));
/** 모킹 뒤에 시험 대상을 가져온다. */
const { sharePage } = await import("./sharePage");

// 공유 주소 응답
describe("공유 주소 응답", () => {
  // 미리보기 봇에는 제목·이미지 태그를 주고 사람은 화면으로 넘기며, 검색에는 내보내지 않는다.
  it("미리보기 봇에는 제목·이미지 태그를 주고 사람은 화면으로 넘기며, 검색에는 내보내지 않는다", async () => {
    const response = sharePage({ title: "PC 견적 · 8/8칸", description: "총 2,345,000원", image: "/api/og/build?b=abc", target: "/build?b=abc" });
    // 응답은 HTML이고
    expect(response.headers.get("content-type")).toBe("text/html; charset=utf-8");
    // 검색에 노출하지 말라는 헤더가 붙는다.
    expect(response.headers.get("x-robots-tag")).toBe("noindex");
    // 본문에는
    const html = await response.text();
    // 공유 이미지 태그(og:image)가 있고
    expect(html).toMatch(/<meta property="og:image" content="https?:\/\/[^"]+\/api\/og\/build\?b=abc">/);
    // 사람을 바로 화면으로 보내는 새로고침 태그가 있으며
    expect(html).toContain('<meta http-equiv="refresh" content="0; url=/build?b=abc">');
    // 직접 열 수 있는 링크도 있다.
    expect(html).toContain('<a href="/build?b=abc">PC 견적 · 8/8칸 열기</a>');
  });

  // 제목·설명·주소의 따옴표와 꺾쇠를 이스케이프해 태그를 깨거나 스크립트를 넣지 못하게 한다.
  it("제목·설명·주소의 따옴표와 꺾쇠를 이스케이프해 태그를 깨거나 스크립트를 넣지 못하게 한다", async () => {
    // 악의적인 문자열을 넣어도
    const html = await sharePage({ title: '"><script>alert(1)</script>', description: "a & b", image: "/x", target: '/build?b="x"' }).text();
    // 스크립트 태그가 생기지 않고
    expect(html).not.toContain("<script>");
    // 꺾쇠와 따옴표는 이스케이프되며
    expect(html).toContain("&quot;&gt;&lt;script&gt;alert(1)&lt;/script&gt;");
    // & 도 이스케이프되고
    expect(html).toContain('content="a &amp; b"');
    // 주소 속 따옴표도 이스케이프된다.
    expect(html).toContain("url=/build?b=&quot;x&quot;");
  });
});
