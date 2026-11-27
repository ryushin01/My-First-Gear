import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const { sharePage } = await import("./sharePage");

describe("공유 주소 응답", () => {
  it("미리보기 봇에는 제목·이미지 태그를 주고 사람은 화면으로 넘기며, 검색에는 내보내지 않는다", async () => {
    const response = sharePage({ title: "PC 견적 · 8/8칸", description: "총 2,345,000원", image: "/api/og/build?b=abc", target: "/build?b=abc" });
    expect(response.headers.get("content-type")).toBe("text/html; charset=utf-8");
    expect(response.headers.get("x-robots-tag")).toBe("noindex");
    const html = await response.text();
    expect(html).toMatch(/<meta property="og:image" content="https?:\/\/[^"]+\/api\/og\/build\?b=abc">/);
    expect(html).toContain('<meta http-equiv="refresh" content="0; url=/build?b=abc">');
    expect(html).toContain('<a href="/build?b=abc">PC 견적 · 8/8칸 열기</a>');
  });

  it("제목·설명·주소의 따옴표와 꺾쇠를 이스케이프해 태그를 깨거나 스크립트를 넣지 못하게 한다", async () => {
    const html = await sharePage({ title: '"><script>alert(1)</script>', description: "a & b", image: "/x", target: '/build?b="x"' }).text();
    expect(html).not.toContain("<script>");
    expect(html).toContain("&quot;&gt;&lt;script&gt;alert(1)&lt;/script&gt;");
    expect(html).toContain('content="a &amp; b"');
    expect(html).toContain("url=/build?b=&quot;x&quot;");
  });
});
