import { expect, test } from "@playwright/test";

// RSS 피드: /feed.xml이 RSS 2.0 본문과 올바른 형식으로 응답한다.
test("RSS 피드: /feed.xml이 RSS 2.0 본문과 올바른 형식으로 응답한다", async ({ request }) => {
  const response = await request.get("/feed.xml");
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("application/rss+xml");
  const xml = await response.text();
  // XML 선언, rss 2.0, 한국어 채널이고
  expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
  expect(xml).toContain('<rss version="2.0"');
  expect(xml).toContain("<language>ko</language>");
  // 항목이 10~30개다.
  const items = xml.match(/<item>/g) ?? [];
  expect(items.length).toBeGreaterThanOrEqual(10);
  // 본문이 로그인 화면(HTML)이 아니라 RSS 항목이어야 한다.
  expect(items.length).toBeLessThanOrEqual(30);
  expect(xml).not.toContain("<html");
  // 항목 링크는 모두 전체 주소이고 상품 주소가 포함된다.
  const links = [...xml.matchAll(/<item>[\s\S]*?<link>([^<]+)<\/link>/g)].map((m) => m[1] ?? "");
  expect(links.every((link) => /^https?:\/\//.test(link))).toBe(true);
  expect(links.some((link) => link.includes("/product/"))).toBe(true);
});

// RSS 피드: 화면 <head>에 자동 발견 링크가 있다.
test("RSS 피드: 화면 <head>에 자동 발견 링크가 있다", async ({ page }) => {
  for (const path of ["/", "/gear"]) {
    await page.goto(path);
    const href = await page.locator('head link[rel="alternate"][type="application/rss+xml"]').first().getAttribute("href");
    expect(href, `${path}에 RSS 링크`).toMatch(/\/feed\.xml$/);
  }
});

// RSS 피드: robots.txt가 피드를 막지 않는다.
test("RSS 피드: robots.txt가 피드를 막지 않는다", async ({ request }) => {
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).not.toMatch(/Disallow:\s*\/feed/);
});
