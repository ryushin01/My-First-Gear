import superagent from "superagent";

/** 쇼핑몰 응답을 기다리는 최대 시간(ms). 넘기면 갱신을 포기하고 오류만 남긴다. */
export const REVALIDATE_TIMEOUT_MS = 10_000;

/** 쇼핑몰 캐시를 갱신한다. 태그를 주지 않으면 판매 정보(merch) 캐시를 비운다. 설정이 없으면(로컬) 건너뛴다. */
export async function revalidateShop(tags?: string[]): Promise<void> {
  const url = process.env.MFG_SHOP_URL;
  const secret = process.env.MFG_REVALIDATE_SECRET;
  if (!url || !secret) return;
  try {
    await superagent
      .post(`${url}/api/revalidate`)
      .timeout(REVALIDATE_TIMEOUT_MS)
      .set("x-revalidate-secret", secret)
      .set("content-type", "application/json")
      // fetch처럼 4xx·5xx 응답은 오류로 보지 않는다(기존 동작 유지). 연결 실패·시간 초과만 catch로 간다.
      .ok(() => true)
      .send(tags ? { tags } : {});
  } catch (error) {
    console.error("[admin] 쇼핑몰 캐시를 갱신하지 못했습니다.", error);
  }
}
