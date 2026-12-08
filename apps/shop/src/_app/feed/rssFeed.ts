// RSS 만들기 도구와 상품·업데이트 소식 데이터
import { buildRss, mergeFeedItems, productFeedItems, products, releaseNoteFeedItems, releaseNotes } from "@mfg/catalog";
// 사이트 이름·설명·주소
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/shared/config";

/** 업데이트 소식 링크의 기준 주소(GitHub 릴리스) */
const RELEASES_URL = "https://github.com/ryushin01/My-First-Gear/releases/tag/";

/**
 * 신상품과 업데이트 소식(/feed.xml, RSS 2.0). 요청 값을 읽지 않으므로 빌드할 때 정적으로 만든다.
 * 상품은 출시일이 있는 것만 최신순 20건, 업데이트는 최신 10건(CHANGELOG.md에서 미리 만든 releaseNotes.ts)이고 합쳐서 30건까지 싣는다.
 */
export function GET() {
  // 상품 소식과 업데이트 소식을 합쳐 정렬한 목록
  const items = mergeFeedItems([...productFeedItems(products, SITE_URL.origin), ...releaseNoteFeedItems(releaseNotes, RELEASES_URL)]);
  // RSS 글자를 만든다.
  const xml = buildRss(
    {
      // 채널 정보: 제목, 주소, 설명, 자기 자신의 주소
      title: `${SITE_NAME} — 신상품과 업데이트`,
      link: new URL("/", SITE_URL).href,
      description: SITE_DESCRIPTION,
      selfUrl: new URL("/feed.xml", SITE_URL).href,
    },
    items,
  );
  // RSS 형식으로 답하고, 중간 캐시는 1시간·오래된 값은 하루까지 쓰게 한다.
  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
