// 전체 상품 목록을 만드는 곳. 쇼핑몰·어드민·DB 시드가 모두 여기서 상품을 가져간다.
// 포트폴리오용 가상 상품 데이터다. 데스크 셋업 장비는 퓨처테리어 커뮤니티 게시글에 자주 나온 제품에서 골랐다.
import { coreProducts } from "./coreProducts";
import { deskSetupProducts } from "./deskSetupProducts";
import { withEnglish } from "./english";
import { premiumProducts } from "./premiumProducts";
import { newProducts } from "./newProducts";
import { linkToV, productsFromV } from "./sync/fromV";
import { vFeed } from "./sync/vFeed";
import type { Product } from "./types";

/**
 * 이 쇼핑몰이 직접 올린 상품(PC 부품·데스크 셋업·고가 상품).
 * V 배치도에도 있는 제품에는 V 모델 id를 달고(linkToV), 이름·브랜드가 한글이면 영문 표기를 함께 단다(영어 병기, withEnglish).
 */
export const nativeProducts: Product[] = linkToV([...coreProducts, ...deskSetupProducts, ...premiumProducts, ...newProducts], vFeed).map(withEnglish);

/**
 * V 배치도에만 있던 제품을 더한 전체 상품. V 피드는 매일 동기화한다(scripts/sync-v-feed.mjs).
 * productsFromV는 이미 있는 상품과 같은 제품은 빼고 가져온다(두 번 나오지 않게).
 */
export const products: Product[] = [...nativeProducts, ...productsFromV(vFeed, nativeProducts).map(withEnglish)];
