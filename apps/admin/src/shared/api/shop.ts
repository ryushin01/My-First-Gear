// 어드민에서 쇼핑몰에 보내는 요청. 어드민이 값을 바꾸면 쇼핑몰의 캐시도 갱신해야 한다.
// HTTP 요청 라이브러리
import superagent from "superagent";

/** 쇼핑몰 응답을 기다리는 최대 시간(ms). 넘기면 갱신을 포기하고 오류만 남긴다. */
export const REVALIDATE_TIMEOUT_MS = 10_000;

/** 쇼핑몰 캐시를 갱신한다. 태그를 주지 않으면 판매 정보(merch) 캐시를 비운다. 설정이 없으면(로컬) 건너뛴다. */
export async function revalidateShop(tags?: string[]): Promise<void> {
  // 쇼핑몰 주소와 두 앱이 같이 쓰는 비밀값
  const url = process.env.MFG_SHOP_URL;
  const secret = process.env.MFG_REVALIDATE_SECRET;
  // 둘 중 하나라도 없으면 아무것도 하지 않는다.
  if (!url || !secret) return;
  try {
    await superagent
      // 쇼핑몰의 갱신 주소에 POST한다.
      .post(`${url}/api/revalidate`)
      .timeout(REVALIDATE_TIMEOUT_MS)
      // 비밀값을 헤더로 보낸다.
      .set("x-revalidate-secret", secret)
      // fetch처럼 4xx·5xx 응답은 오류로 보지 않는다(기존 동작 유지). 연결 실패·시간 초과만 catch로 간다.
      .set("content-type", "application/json")
      .ok(() => true)
      // 태그가 있으면 태그를, 없으면 빈 객체를 보낸다.
      .send(tags ? { tags } : {});
  } catch (error) {
    // 갱신하지 못해도 어드민 저장은 이미 끝났으므로 오류만 남기고 던지지 않는다.
    console.error("[admin] 쇼핑몰 캐시를 갱신하지 못했습니다.", error);
  }
}
