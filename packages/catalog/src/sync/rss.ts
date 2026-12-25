// RSS 2.0 피드 만들기: 신상품과 업데이트 소식을 XML로 쓴다(쇼핑몰 /feed.xml).
// XML은 <, & 같은 글자에 특별한 뜻이 있어, 값은 꼭 바꿔(escape) 넣어야 문서가 깨지지 않는다.
import type { Product } from "../types";

/** 피드 항목 한 개. */
export type RssItem = {
  title: string;
  link: string;
  guid: string;
  // 발행 시각. 날짜만 있으면 한국 시간 0시로 본다.
  date: Date;
  description: string;
};

/** 피드 전체 정보. selfUrl은 이 피드 자신의 주소(atom:link)로, 리더가 피드 위치를 확인할 때 쓴다. */
export type RssChannel = {
  title: string;
  link: string;
  description: string;
  selfUrl: string;
  language?: string;
};

/** XML 특수 문자와 바꿀 표기. */
const XML_ESCAPES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" };

/** 글자에서 특수 문자를 찾아 표기로 바꾼다. 정규식의 g는 "모두 찾기". */
export const escapeXml = (text: string) => text.replace(/[&<>"']/g, (char) => XML_ESCAPES[char] ?? char);

/** XML 1.0에서 쓸 수 없는 제어 문자를 지운다(줄바꿈·탭은 둔다). */
const stripControl = (text: string) => text.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "");

/** 값을 XML에 넣기 전에 거치는 함수: 제어 문자 지우기 → 특수 문자 바꾸기. */
const text = (value: string) => escapeXml(stripControl(value));

/** "2024-11-07" 같은 날짜를 한국 시간 0시로 본다. 올바르지 않으면 undefined. */
export function parseKoreanDate(value: string): Date | undefined {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  // +09:00을 붙여야 어느 나라 서버에서 돌려도 한국 날짜 0시가 된다.
  const date = new Date(`${value}T00:00:00+09:00`);
  // 날짜를 읽지 못하면 getTime()이 NaN이다.
  return Number.isNaN(date.getTime()) ? undefined : date;
}

/** RSS 2.0 문서를 만든다. 항목은 최신순으로 이미 정렬해 넘긴다. */
export function buildRss(channel: RssChannel, items: readonly RssItem[], generator = "My First Gear"): string {
  // 가장 최근 항목의 날짜를 피드 갱신 시각으로 쓴다. reduce로 하나씩 비교해 최댓값을 찾는다.
  const lastBuild = items.reduce<Date | undefined>((latest, item) => (!latest || item.date > latest ? item.date : latest), undefined);
  const lines = [
    // XML 선언과 RSS 뿌리 요소. atom 이름공간은 atom:link를 쓰려고 선언한다.
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "<channel>",
    `<title>${text(channel.title)}</title>`,
    `<link>${text(channel.link)}</link>`,
    `<description>${text(channel.description)}</description>`,
    `<language>${text(channel.language ?? "ko")}</language>`,
    `<generator>${text(generator)}</generator>`,
    // 항목이 없으면 갱신 시각 줄을 넣지 않는다(빈 배열을 펼침).
    ...(lastBuild ? [`<lastBuildDate>${lastBuild.toUTCString()}</lastBuildDate>`] : []),
    `<atom:link href="${text(channel.selfUrl)}" rel="self" type="application/rss+xml"/>`,
    // 항목마다 여러 줄을 만들어 한 겹 펼친다.
    ...items.flatMap((item) => [
      "<item>",
      `<title>${text(item.title)}</title>`,
      `<link>${text(item.link)}</link>`,
      // isPermaLink="true": guid가 그대로 열 수 있는 주소라는 뜻.
      `<guid isPermaLink="true">${text(item.guid)}</guid>`,
      // RSS 날짜는 RFC 822 형식이어야 해서 toUTCString()을 쓴다.
      `<pubDate>${item.date.toUTCString()}</pubDate>`,
      `<description>${text(item.description)}</description>`,
      "</item>",
    ]),
    "</channel>",
    "</rss>",
  ];
  // 마지막 줄바꿈까지 붙여 파일 끝이 깔끔하게 한다.
  return `${lines.join("\n")}\n`;
}

/** 출시일이 있는 상품을 최신 출시순으로 골라 항목으로 만든다. V에서 가져와 출시일을 모르는 상품은 뺀다. */
export function productFeedItems(products: readonly Product[], origin: string, limit = 20): RssItem[] {
  return (
    products
      // 출시일을 읽은 상품만 남긴다(flatMap에서 빈 배열은 빠진다).
      .flatMap((product) => {
        const date = product.releasedAt ? parseKoreanDate(product.releasedAt) : undefined;
        return date ? [{ product, date }] : [];
      })
      // 최신 출시가 먼저, 같은 날이면 slug 순으로 늘 같은 순서를 만든다.
      .sort((a, b) => b.date.getTime() - a.date.getTime() || a.product.slug.localeCompare(b.product.slug))
      .slice(0, limit)
      .map(({ product, date }) => {
        // origin(사이트 주소)을 기준으로 절대 주소를 만든다. 피드 리더는 상대 주소를 열 수 없다.
        const url = new URL(`/product/${product.slug}`, origin).href;
        return {
          title: `[신상품] ${product.brand} ${product.name}`,
          link: url,
          guid: url,
          date,
          description: `${product.tagline} · 판매가 ${product.price.toLocaleString("ko-KR")}원 (가상 가격, 포트폴리오 데모)`,
        };
      })
  );
}

/** 업데이트 소식 한 건(CHANGELOG의 한 절). date는 YYYY-MM-DD. */
export type ReleaseNote = { version: string; date: string; summary: string };

/** 마크다운 기호를 걷어 낸 한 줄 글로 줄인다: [글](주소) → 글, 백틱·별표와 이스케이프(\~) 역슬래시 지우기, 공백 줄이기. */
const plain = (markdown: string) =>
  markdown
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[`*]/g, "")
    .replace(/\\([~_#])/g, "$1")
    .replace(/\s+/g, " ")
    .trim();

/** CHANGELOG.md의 `## x.y.z - YYYY-MM-DD` 절마다 앞부분 글 한 토막을 뽑아 최신순으로 돌려준다. */
export function parseChangelog(markdown: string, maxLength = 280): ReleaseNote[] {
  const notes: ReleaseNote[] = [];
  // 줄 맨 앞의 "## "로 자른다(m 플래그: ^가 줄마다 맞음). 첫 조각은 제목 앞 글이라 버린다.
  for (const section of markdown.split(/^## /m).slice(1)) {
    // 첫 줄은 절 제목, 나머지는 본문.
    const [heading = "", ...body] = section.split("\n");
    // "1.12.0 - 2026-12-08" 모양만 받는다.
    const match = /^(\d+\.\d+\.\d+)\s+-\s+(\d{4}-\d{2}-\d{2})\s*$/.exec(heading.trim());
    // 버전 절이 아니거나 날짜가 틀리면 건너뛴다.
    if (!match || !parseKoreanDate(match[2] ?? "")) continue;
    const summary = plain(
      body
        // 목록 기호(- 또는 *)를 떼고 빈 줄을 지운 뒤 한 줄로 잇는다.
        .map((line) => line.replace(/^\s*[-*]\s+/, ""))
        .filter((line) => line.trim() !== "")
        .join(" "),
    );
    notes.push({
      version: match[1] ?? "",
      date: match[2] ?? "",
      // 너무 길면 잘라서 …을 붙인다.
      summary: summary.length > maxLength ? `${summary.slice(0, maxLength - 1)}…` : summary,
    });
  }
  // 날짜가 늦은 것이 먼저, 같은 날이면 버전 번호가 큰 것이 먼저(numeric: 1.10이 1.9보다 크게).
  return notes.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.version.localeCompare(a.version, undefined, { numeric: true })));
}

/** 쇼핑몰 피드에 싣는 최신 업데이트 개수. 생성 파일(releaseNotes.ts)도 이 개수만 담는다. */
export const RELEASE_NOTE_LIMIT = 10;

/** 업데이트 소식을 피드 항목으로 만든다. 링크는 GitHub 릴리스(…/releases/tag/vX.Y.Z). */
export function releaseNoteFeedItems(notes: readonly ReleaseNote[], releaseBaseUrl: string): RssItem[] {
  // 끝에 /가 없으면 붙인다. new URL("v1.0.0", "…/tag")은 마지막 조각을 갈아 끼워 버리기 때문이다.
  const base = releaseBaseUrl.endsWith("/") ? releaseBaseUrl : `${releaseBaseUrl}/`;
  return notes.flatMap((note) => {
    const date = parseKoreanDate(note.date);
    if (!date) return [];
    const url = new URL(`v${note.version}`, base).href;
    return [{ title: `[업데이트] v${note.version}`, link: url, guid: url, date, description: note.summary }];
  });
}

/** 상품과 변경 기록 항목을 합쳐 최신순으로 자른다. 원본 배열을 바꾸지 않게 복사해서 정렬한다. */
export function mergeFeedItems(items: readonly RssItem[], limit = 30): RssItem[] {
  return [...items].sort((a, b) => b.date.getTime() - a.date.getTime() || b.guid.localeCompare(a.guid, undefined, { numeric: true })).slice(0, limit);
}
