// 태그를 비우는 Next 함수
import { revalidateTag } from "next/cache";
// 시간 차이로 알아내지 못하게 비교하는 함수
import { timingSafeEqual } from "node:crypto";
// 판매 정보 캐시 태그
import { MERCH_TAG } from "@/entities/product/index.server";

/** 두 문자열을 길이와 내용이 모두 같을 때만 같다고 본다(비밀값 비교용). */
function safeEqual(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

/**
 * 어드민과 데모 초기화 함수가 판매 정보를 바꾼 뒤 호출한다.
 * 헤더 x-revalidate-secret이 MFG_REVALIDATE_SECRET과 같아야 한다.
 */
export async function POST(request: Request) {
  // 서버에 정한 비밀값과
  const secret = process.env.MFG_REVALIDATE_SECRET;
  // 요청이 보낸 값을
  const given = request.headers.get("x-revalidate-secret") ?? "";
  // 비밀값이 없거나 다르면 401로 거절한다.
  if (!secret || !safeEqual(given, secret)) {
    return Response.json({ ok: false }, { status: 401 });
  }
  // 본문에 tags가 있으면 그 태그만, 없으면 판매 정보 캐시를 비운다. 허용한 태그 형식만 받는다.
  const body = (await request.json().catch(() => null)) as { tags?: unknown } | null;
  const requested = Array.isArray(body?.tags) ? body.tags.filter((t): t is string => typeof t === "string") : [MERCH_TAG];
  // 판매 정보 태그이거나 "community:상품 id" 모양인 것만, 최대 20개까지 허용한다.
  const tags = requested.filter((tag) => tag === MERCH_TAG || /^community:p-[a-z]+-\d{3}$/.test(tag)).slice(0, 20);
  // 태그마다 캐시를 바로 만료시킨다.
  for (const tag of tags) revalidateTag(tag, { expire: 0 });
  // 비운 태그를 알려 준다.
  return Response.json({ ok: true, tags });
}
