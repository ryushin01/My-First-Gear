// @mfg/catalog 패키지의 공개 API. 상품·카테고리·호환성 검사·검색·추천·V 피드 동기화 등 순수 TypeScript 기능을 내보낸다.
// React·DB에 기대지 않아 쇼핑몰·어드민·DB·스크립트 어디서나 가져다 쓸 수 있다.
// export *: 그 파일이 내보내는 것을 모두 다시 내보낸다.
export * from "./types";
export * from "./guards";
export * from "./categories";
export * from "./products";
export * from "./queries";
export * from "./compatibility";
export * from "./services";
export * from "./search";
export * from "./recommend";
export * from "./setup";
export * from "./sales";
// sync 폴더는 필요한 것만 골라 내보낸다(내부 도우미가 바깥에 새지 않게).
export { V_PLANNER_URL, type PlannerFeed, type PlannerFeedItem, type ShopFeed, type ShopFeedItem } from "./sync/feeds";
export { shopFeed } from "./sync/shopFeed";
export {
  buildRss,
  mergeFeedItems,
  parseChangelog,
  productFeedItems,
  RELEASE_NOTE_LIMIT,
  releaseNoteFeedItems,
  type ReleaseNote,
  type RssItem,
} from "./sync/rss";
// CHANGELOG에서 미리 만들어 둔 업데이트 소식(RSS용).
export { releaseNotes } from "./sync/releaseNotes";
