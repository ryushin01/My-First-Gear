// 셋업 풀기·칸 목록·총액 계산
import { decodeSetup, setupSlots, setupTotal, toSetup } from "@mfg/catalog";
// 판매 정보를 반영한 카탈로그 읽기
import { getCatalog } from "@/entities/product/index.server";
// 구성 이미지 그리기
import { renderSet } from "@/shared/lib/og";

/** 공유 주소의 셋업(`/setup?s=`)을 칸 순서대로 풀고 총액을 낸다. 공유 이미지와 미리보기 제목이 같은 값을 쓴다. */
export async function summarizeSetup(encoded: string) {
  // 주소 값은 500자까지만 읽고 푼다.
  const state = decodeSetup(encoded.slice(0, 500));
  // 읽을 수 없으면 null
  if (!state) return null;
  // 카탈로그에서 상품을 찾아 칸별 셋업으로 만든다.
  const setup = toSetup(state, await getCatalog());
  // 칸 순서대로 고른 장비를 모은다.
  const rows = setupSlots.flatMap((slot) => {
    const product = setup[slot.id];
    return product ? [{ slot: slot.label, product }] : [];
  });
  // 고른 장비가 하나라도 있을 때만 요약을 돌려준다.
  return rows.length > 0 ? { rows, total: setupTotal(setup) } : null;
}

/** GET /api/og/setup?s=… : 데스크 셋업 공유 이미지 (장비 그림·이름과 총액) */
export async function GET(request: Request) {
  // 주소의 s(셋업 문자열)로 요약을 만든다.
  const summary = await summarizeSetup(new URL(request.url).searchParams.get("s") ?? "");
  // 비어 있으면 400으로 거절한다.
  if (!summary) return new Response("셋업이 비어 있습니다.", { status: 400 });
  // 이미지를 그린다.
  const image = await renderSet({
    label: `DESK SETUP · ${summary.rows.length} / ${setupSlots.length}`,
    rows: summary.rows,
    note: "데스크 셋업",
    total: summary.total,
  });
  // 가격이 바뀔 수 있어 하루만 캐시한다(같은 주소면 같은 구성).
  image.headers.set("Cache-Control", "public, max-age=86400");
  return image;
}
