// RSS 피드 테스트: 이스케이프, 날짜, 항목 고르기, CHANGELOG 읽기, 문서 모양.
import { describe, expect, it } from "vitest";
import { products } from "../products";
import type { Product } from "../types";
import { buildRss, escapeXml, mergeFeedItems, parseChangelog, parseKoreanDate, productFeedItems, releaseNoteFeedItems } from "./rss";

/** 테스트용 사이트 주소와 릴리스 주소(실제로 요청하지 않는다). */
const ORIGIN = "https://shop.example";
const RELEASES = "https://github.com/ryushin01/My-First-Gear/releases/tag/";

/** 여는 태그와 닫는 태그가 짝이 맞는지, 이스케이프하지 않은 &가 없는지 본다(간단한 XML 검사기). */
function assertWellFormed(xml: string) {
  expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
  // &amp; 같은 표기가 아닌 맨 &가 있으면 XML이 깨진다.
  expect(xml).not.toMatch(/&(?!(?:amp|lt|gt|quot|apos);)/);
  // 여는 태그를 쌓고 닫는 태그를 만날 때마다 꺼내 이름을 비교한다.
  const stack: string[] = [];
  for (const [tag, name] of xml.replace(/^<\?xml[^>]*\?>/, "").matchAll(/<\/?([A-Za-z][\w:-]*)[^>]*>/g)) {
    // <a/>처럼 스스로 닫는 태그는 건너뛴다.
    if (tag.endsWith("/>")) continue;
    if (tag.startsWith("</")) expect(stack.pop()).toBe(name);
    else stack.push(name ?? "");
  }
  // 다 끝나면 남은 태그가 없어야 한다.
  expect(stack).toEqual([]);
}

/** 첫 상품을 바탕으로 필요한 값만 바꾼 상품을 만든다. */
const sample = (over: Partial<Product>): Product => ({ ...products[0]!, ...over });

describe("RSS 피드", () => {
  it("글자를 XML로 이스케이프한다", () => {
    expect(escapeXml(`A&B <C> "D" 'E'`)).toBe("A&amp;B &lt;C&gt; &quot;D&quot; &apos;E&apos;");
  });

  it("날짜는 한국 시간 0시로 읽고 틀린 값은 버린다", () => {
    // 한국 0시는 UTC로 전날 15시다.
    expect(parseKoreanDate("2024-11-07")?.toISOString()).toBe("2024-11-06T15:00:00.000Z");
    // 13월 40일처럼 없는 날짜는 버린다.
    expect(parseKoreanDate("2024-13-40")).toBeUndefined();
    expect(parseKoreanDate("2024/11/07")).toBeUndefined();
  });

  it("출시일이 있는 상품만 최신순으로 항목이 된다", () => {
    const items = productFeedItems(
      [
        sample({ slug: "old", releasedAt: "2023-01-01" }),
        sample({ slug: "new", releasedAt: "2025-06-01" }),
        sample({ slug: "unknown", releasedAt: undefined }),
      ],
      ORIGIN,
    );
    expect(items.map((item) => item.link)).toEqual([`${ORIGIN}/product/new`, `${ORIGIN}/product/old`]);
    expect(items.every((item) => item.guid === item.link)).toBe(true);
  });

  it("실제 카탈로그에서 상품 항목을 20건까지 뽑고 모두 절대 주소다", () => {
    const items = productFeedItems(products, ORIGIN);
    expect(items.length).toBeGreaterThan(0);
    expect(items.length).toBeLessThanOrEqual(20);
    expect(items.every((item) => item.link.startsWith(`${ORIGIN}/product/`))).toBe(true);
    // 앞 항목의 날짜가 뒤 항목보다 늦거나 같아야 한다(최신순).
    for (let i = 1; i < items.length; i += 1) expect(items[i - 1]!.date.getTime()).toBeGreaterThanOrEqual(items[i]!.date.getTime());
  });

  it("CHANGELOG의 절마다 버전·날짜·요약을 뽑는다", () => {
    // 테스트용 CHANGELOG. 마크다운 기호와 잘못된 제목을 섞어 둔다.
    const md = [
      "# 버전 기록",
      "",
      "## 1.7.1 - 2026-11-23",
      "",
      "- 수정: 어드민 로고가 `/_next/image`로 요청되어 **402**에 걸리던 문제 [자세히](https://example.com)",
      "",
      "## 1.7.0 - 2026-11-22",
      "",
      "어드민 화면을 다시 꾸몄습니다.",
      "",
      "- 바탕: 흰색",
      "",
      "## 잘못된 제목",
      "- 무시",
    ].join("\n");
    const entries = parseChangelog(md);
    expect(entries.map((e) => e.version)).toEqual(["1.7.1", "1.7.0"]);
    // 링크·백틱·굵은 글씨 기호가 걷혀야 한다.
    expect(entries[0]?.summary).toBe("수정: 어드민 로고가 /_next/image로 요청되어 402에 걸리던 문제 자세히");
    expect(entries[1]?.summary).toContain("어드민 화면을 다시 꾸몄습니다.");
    const items = releaseNoteFeedItems(parseChangelog(md), RELEASES);
    expect(items[0]?.link).toBe(`${RELEASES}v1.7.1`);
    expect(items[0]?.title).toBe("[업데이트] v1.7.1");
  });

  it("마크다운 이스케이프(3\\~13개)는 역슬래시를 떼고, 경로의 역슬래시는 그대로 둔다", () => {
    const [entry] = parseChangelog("## 1.0.0 - 2026-01-01\n\n- 3\\~13개씩, C:\\temp\n");
    expect(entry?.summary).toBe("3~13개씩, C:\\temp");
  });

  it("긴 요약은 줄여 넣는다", () => {
    // 500자를 100자로 줄이면 끝이 …이어야 한다.
    const [entry] = parseChangelog(`## 1.0.0 - 2026-01-01\n\n- ${"가".repeat(500)}\n`, 100);
    expect(entry?.summary.length).toBe(100);
    expect(entry?.summary.endsWith("…")).toBe(true);
  });

  it("RSS 2.0 문서가 올바른 XML이고 필수 필드를 갖는다", () => {
    // 상품 항목과 업데이트 항목을 합쳐 실제 피드를 만든다.
    const items = mergeFeedItems([
      ...productFeedItems(products, ORIGIN),
      ...releaseNoteFeedItems(parseChangelog("## 1.0.0 - 2026-01-01\n\n- 첫 버전 & <시작>\n"), RELEASES),
    ]);
    const xml = buildRss({ title: "내 소식 & 장비", link: `${ORIGIN}/`, description: "설명", selfUrl: `${ORIGIN}/feed.xml` }, items);
    assertWellFormed(xml);
    expect(xml).toContain('<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">');
    expect(xml).toContain("<language>ko</language>");
    expect(xml).toContain(`<atom:link href="${ORIGIN}/feed.xml" rel="self" type="application/rss+xml"/>`);
    expect(xml).toContain("<title>내 소식 &amp; 장비</title>");
    expect(xml).toContain("첫 버전 &amp; &lt;시작&gt;");
    const count = items.length;
    expect(xml.match(/<item>/g)).toHaveLength(count);
    // 필수 태그가 항목 수만큼 있어야 한다. <guid isPermaLink…>처럼 속성이 붙은 태그도 센다.
    for (const tag of ["title", "link", "guid", "pubDate", "description"])
      expect(xml.match(new RegExp(`<${tag}>|<${tag} `, "g"))!.length).toBeGreaterThanOrEqual(count);
    // pubDate는 "Mon, 01 Jan 2026 00:00:00 GMT" 모양이어야 한다.
    expect(xml.match(/<pubDate>[A-Z][a-z]{2}, \d{2} [A-Z][a-z]{2} \d{4} \d{2}:\d{2}:\d{2} GMT<\/pubDate>/g)).toHaveLength(count);
    // guid는 모두 다르고 절대 주소여야 한다.
    const guids = [...xml.matchAll(/<guid[^>]*>([^<]+)<\/guid>/g)].map((m) => m[1]);
    expect(new Set(guids).size).toBe(guids.length);
    expect(guids.every((guid) => /^https?:\/\//.test(guid ?? ""))).toBe(true);
  });

  it("항목을 합치면 최신순으로 한도만큼만 남긴다", () => {
    // 1·5·3일 항목을 넣고 둘만 남기면 5일·3일이 남아야 한다.
    const item = (n: number) => ({ title: `t${n}`, link: `${ORIGIN}/${n}`, guid: `${ORIGIN}/${n}`, date: new Date(2026, 0, n), description: "" });
    const merged = mergeFeedItems([item(1), item(5), item(3)], 2);
    expect(merged.map((i) => i.title)).toEqual(["t5", "t3"]);
  });

  it("발행일이 같으면 버전이 높은 업데이트가 먼저 온다", () => {
    // 같은 날 나온 업데이트 세 개.
    const day = new Date("2026-11-23T00:00:00+09:00");
    const note = (version: string) => ({
      title: version,
      link: `${RELEASES}v${version}`,
      guid: `${RELEASES}v${version}`,
      date: day,
      description: "",
    });
    expect(mergeFeedItems([note("1.7.0"), note("1.8.0"), note("1.7.1")]).map((i) => i.title)).toEqual(["1.8.0", "1.7.1", "1.7.0"]);
  });

  it("제어 문자는 지운다", () => {
    // \u0001 같은 제어 문자는 XML에 넣을 수 없다.
    const xml = buildRss({ title: "a\u0001b", link: `${ORIGIN}/`, description: "d", selfUrl: `${ORIGIN}/feed.xml` }, []);
    expect(xml).toContain("<title>ab</title>");
    assertWellFormed(xml);
  });
});
