import { buildRss, mergeFeedItems, productFeedItems, products, releaseNoteFeedItems, releaseNotes } from "@mfg/catalog";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/shared/config";

const RELEASES_URL = "https://github.com/ryushin01/My-First-Gear/releases/tag/";

/**
 * 신상품과 업데이트 소식(/feed.xml, RSS 2.0). 요청 값을 읽지 않으므로 빌드할 때 정적으로 만든다.
 * 상품은 출시일이 있는 것만 최신순 20건, 업데이트는 최신 10건(CHANGELOG.md에서 미리 만든 releaseNotes.ts)이고 합쳐서 30건까지 싣는다.
 */
export function GET() {
  const items = mergeFeedItems([...productFeedItems(products, SITE_URL.origin), ...releaseNoteFeedItems(releaseNotes, RELEASES_URL)]);
  const xml = buildRss(
    {
      title: `${SITE_NAME} — 신상품과 업데이트`,
      link: new URL("/", SITE_URL).href,
      description: SITE_DESCRIPTION,
      selfUrl: new URL("/feed.xml", SITE_URL).href,
    },
    items,
  );
  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
