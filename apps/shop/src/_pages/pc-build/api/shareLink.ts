// 견적 칸 목록과 가격 표시
import { buildSlots, formatPrice } from "@mfg/catalog";
// 견적 요약 계산
import { summarizeBuild } from "@/entities/build";
// 판매 정보를 반영한 카탈로그 읽기
import { getCatalog } from "@/entities/product/index.server";
// 공유 주소 응답 만들기
import { sharePage } from "@/shared/lib/og";

/**
 * GET /share/build?b=… : 견적 공유 주소. 메신저 미리보기에 이 견적의 제목(칸 수·총액)과 이미지를 주고, 사람은 /build?b=…로 보낸다.
 * 견적 화면은 정적 캐시 그대로 둔다(공유할 때만 이 함수가 돈다). 읽을 수 없는 값이면 빈 견적 화면으로.
 */
export async function GET(request: Request) {
  // 주소의 b(견적 문자열)를 500자까지 읽고
  const encoded = (new URL(request.url).searchParams.get("b") ?? "").slice(0, 500);
  // 요약을 만든다.
  const summary = summarizeBuild(encoded, await getCatalog());
  // 읽을 수 없으면 빈 견적 화면(/build)으로 보낸다.
  if (!summary) return new Response(null, { status: 302, headers: { location: "/build" } });
  const value = encodeURIComponent(encoded);
  // 공유 페이지: 제목에 칸 수와 총액, 설명에 상품 이름, 이미지와 이동할 주소를 준다.
  return sharePage({
    title: `PC 견적 · ${summary.rows.length}/${buildSlots.length}칸 · ${formatPrice(summary.total)}`,
    description: summary.rows.map((row) => row.product.name).join(" · "),
    image: `/api/og/build?b=${value}`,
    target: `/build?b=${value}`,
  });
}
