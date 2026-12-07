// 가격 표시와 셋업 칸 목록
import { formatPrice, setupSlots } from "@mfg/catalog";
// 공유 주소 응답 만들기
import { sharePage } from "@/shared/lib/og";
// 셋업 요약 계산
import { summarizeSetup } from "./shareImage";
/**
 * GET /share/setup?s=… : 데스크 셋업 공유 주소. 메신저 미리보기에 이 셋업의 제목(칸 수·총액)과 이미지를 주고, 사람은 /setup?s=…로 보낸다.
 * 셋업 화면은 정적 캐시 그대로 둔다. 읽을 수 없는 값이면 빈 셋업 화면으로.
 */

export async function GET(request: Request) {
  // 주소의 s(셋업 문자열)를 500자까지 읽고
  const encoded = (new URL(request.url).searchParams.get("s") ?? "").slice(0, 500);
  // 요약을 만든다.
  const summary = await summarizeSetup(encoded);
  // 읽을 수 없으면 빈 셋업 화면(/setup)으로 보낸다.
  if (!summary) return new Response(null, { status: 302, headers: { location: "/setup" } });
  const value = encodeURIComponent(encoded);
  // 공유 페이지: 제목에 칸 수와 총액, 설명에 상품 이름, 이미지와 이동할 주소를 준다.
  return sharePage({
    title: `데스크 셋업 · ${summary.rows.length}/${setupSlots.length}칸 · ${formatPrice(summary.total)}`,
    description: summary.rows.map((row) => row.product.name).join(" · "),
    image: `/api/og/setup?s=${value}`,
    target: `/setup?s=${value}`,
  });
}
