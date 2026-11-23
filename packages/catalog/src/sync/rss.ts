import type { Product } from "../types";

export type RssItem = {
  title: string;
  link: string;
  guid: string;
  /** 발행 시각. 날짜만 있으면 한국 시간 0시로 본다. */
  date: Date;
  description: string;
};

export type RssChannel = {
  title: string;
  link: string;
  description: string;
  selfUrl: string;
  language?: string;
};

const XML_ESCAPES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" };

export const escapeXml = (text: string) => text.replace(/[&<>"']/g, (char) => XML_ESCAPES[char] ?? char);

/** XML 1.0에서 쓸 수 없는 제어 문자를 지운다. */
const stripControl = (text: string) => text.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "");

const text = (value: string) => escapeXml(stripControl(value));

/** "2024-11-07" 같은 날짜를 한국 시간 0시로 본다. 올바르지 않으면 undefined. */
export function parseKoreanDate(value: string): Date | undefined {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  const date = new Date(`${value}T00:00:00+09:00`);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

/** RSS 2.0 문서를 만든다. 항목은 최신순으로 이미 정렬해 넘긴다. */
export function buildRss(channel: RssChannel, items: readonly RssItem[], generator = "My First Gear"): string {
  const lastBuild = items.reduce<Date | undefined>((latest, item) => (!latest || item.date > latest ? item.date : latest), undefined);
  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "<channel>",
    `<title>${text(channel.title)}</title>`,
    `<link>${text(channel.link)}</link>`,
    `<description>${text(channel.description)}</description>`,
    `<language>${text(channel.language ?? "ko")}</language>`,
    `<generator>${text(generator)}</generator>`,
    ...(lastBuild ? [`<lastBuildDate>${lastBuild.toUTCString()}</lastBuildDate>`] : []),
    `<atom:link href="${text(channel.selfUrl)}" rel="self" type="application/rss+xml"/>`,
    ...items.flatMap((item) => [
      "<item>",
      `<title>${text(item.title)}</title>`,
      `<link>${text(item.link)}</link>`,
      `<guid isPermaLink="true">${text(item.guid)}</guid>`,
      `<pubDate>${item.date.toUTCString()}</pubDate>`,
      `<description>${text(item.description)}</description>`,
      "</item>",
    ]),
    "</channel>",
    "</rss>",
  ];
  return `${lines.join("\n")}\n`;
}

/** 출시일이 있는 상품을 최신 출시순으로 골라 항목으로 만든다. V에서 가져와 출시일을 모르는 상품은 뺀다. */
export function productFeedItems(products: readonly Product[], origin: string, limit = 20): RssItem[] {
  return products
    .flatMap((product) => {
      const date = product.releasedAt ? parseKoreanDate(product.releasedAt) : undefined;
      return date ? [{ product, date }] : [];
    })
    .sort((a, b) => b.date.getTime() - a.date.getTime() || a.product.slug.localeCompare(b.product.slug))
    .slice(0, limit)
    .map(({ product, date }) => {
      const url = new URL(`/product/${product.slug}`, origin).href;
      return {
        title: `[신상품] ${product.brand} ${product.name}`,
        link: url,
        guid: url,
        date,
        description: `${product.tagline} · 판매가 ${product.price.toLocaleString("ko-KR")}원 (가상 가격, 포트폴리오 데모)`,
      };
    });
}

export type ReleaseNote = { version: string; /** YYYY-MM-DD */ date: string; summary: string };

/** 마크다운 기호를 걷어 낸 한 줄 글로 줄인다. */
const plain = (markdown: string) =>
  markdown
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[`*]/g, "")
    .replace(/\s+/g, " ")
    .trim();

/** CHANGELOG.md의 `## x.y.z - YYYY-MM-DD` 절마다 앞부분 글 한 토막을 뽑아 최신순으로 돌려준다. */
export function parseChangelog(markdown: string, maxLength = 280): ReleaseNote[] {
  const notes: ReleaseNote[] = [];
  for (const section of markdown.split(/^## /m).slice(1)) {
    const [heading = "", ...body] = section.split("\n");
    const match = /^(\d+\.\d+\.\d+)\s+-\s+(\d{4}-\d{2}-\d{2})\s*$/.exec(heading.trim());
    if (!match || !parseKoreanDate(match[2] ?? "")) continue;
    const summary = plain(
      body
        .map((line) => line.replace(/^\s*[-*]\s+/, ""))
        .filter((line) => line.trim() !== "")
        .join(" "),
    );
    notes.push({
      version: match[1] ?? "",
      date: match[2] ?? "",
      summary: summary.length > maxLength ? `${summary.slice(0, maxLength - 1)}…` : summary,
    });
  }
  return notes.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.version.localeCompare(a.version, undefined, { numeric: true })));
}

/** 쇼핑몰 피드에 싣는 최신 업데이트 개수. 생성 파일(releaseNotes.ts)도 이 개수만 담는다. */
export const RELEASE_NOTE_LIMIT = 10;

export function releaseNoteFeedItems(notes: readonly ReleaseNote[], releaseBaseUrl: string): RssItem[] {
  const base = releaseBaseUrl.endsWith("/") ? releaseBaseUrl : `${releaseBaseUrl}/`;
  return notes.flatMap((note) => {
    const date = parseKoreanDate(note.date);
    if (!date) return [];
    const url = new URL(`v${note.version}`, base).href;
    return [{ title: `[업데이트] v${note.version}`, link: url, guid: url, date, description: note.summary }];
  });
}

/** 상품과 변경 기록 항목을 합쳐 최신순으로 자른다. */
export function mergeFeedItems(items: readonly RssItem[], limit = 30): RssItem[] {
  return [...items].sort((a, b) => b.date.getTime() - a.date.getTime() || b.guid.localeCompare(a.guid, undefined, { numeric: true })).slice(0, limit);
}
