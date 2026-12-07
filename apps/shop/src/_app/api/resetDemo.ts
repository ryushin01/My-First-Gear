// 캐시 태그를 비우는 Next 함수
import { revalidateTag } from "next/cache";
// 시간 차이로 알아내지 못하게 비교하는 함수
import { timingSafeEqual } from "node:crypto";
// 상품 목록
import { products } from "@mfg/catalog";
// 만료 기록 정리, 데모 초기화, DB 연결
import { getDb, hasDatabase, purgeStaleRecords, resetDemoData } from "@mfg/db";
// 판매 정보 캐시 태그
import { MERCH_TAG } from "@/entities/product/index.server";

/** 크론 요청의 비밀값(Authorization: Bearer ...)이 맞는지 확인한다. */
function authorized(request: Request) {
  // 서버에 정한 비밀값이 없으면 항상 거절한다.
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  // 요청이 보낸 값과
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  // 기대하는 값을 같은 길이·내용일 때만 같다고 본다.
  const expected = Buffer.from(`Bearer ${secret}`);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

/**
 * Vercel Cron이 매일 04:00(KST)에 부른다 (apps/shop/vercel.json).
 * 1. 만료된 세션과 하루 지난 시도 기록을 지운다(항상).
 * 2. 데모 초기화: 주문·상담·회원을 지우고 판매 정보와 데모 회원·후기·질문을 시드 값으로 되돌린 뒤 캐시를 비운다.
 * 실제 서비스로 운영할 때는 MFG_DEMO_RESET=off로 끄고 정리만 한다.
 */
export async function GET(request: Request) {
  // 비밀값이 맞지 않으면 401
  if (!authorized(request)) return Response.json({ ok: false }, { status: 401 });
  // DB가 없으면 503
  if (!hasDatabase()) return Response.json({ ok: false, message: "DB 연결 없음" }, { status: 503 });
  const db = getDb();
  // 만료된 세션과 오래된 시도 기록을 지운다.
  const purged = await purgeStaleRecords(db);
  // 초기화를 끌 수 있는 설정(MFG_DEMO_RESET=off)
  const reset = process.env.MFG_DEMO_RESET !== "off";
  if (reset) {
    // 데모 데이터를 시드 값으로 되돌린다.
    await resetDemoData(db);
    // 판매 정보 캐시를 비우고
    revalidateTag(MERCH_TAG, { expire: 0 });
    // 상품별 후기·질문 캐시도 모두 비운다.
    for (const product of products) revalidateTag(`community:${product.id}`, { expire: 0 });
  }
  // 처리 결과를 서버 로그에 남긴다(지운 세션·기록 수와 초기화 여부).
  console.log(
    `[cron] 만료 세션 ${purged.sessions}개·오래된 시도 기록 ${purged.attempts}개를 지웠습니다.${reset ? " 데모 데이터를 처음 상태로 돌렸습니다." : ""}`,
  );
  // 결과를 JSON으로 답한다.
  return Response.json({ ok: true, purged, reset });
}
