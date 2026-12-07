// 서버에서만 실행되는 서버 액션 파일
"use server";

// 태그 캐시를 갱신하는 함수
import { updateTag } from "next/cache";
// slug로 상품 찾기
import { getProductBySlug } from "@mfg/catalog";
// 주문·상담·시도 제한 관련 DB 함수와 오류 타입
import {
  attemptKey,
  createConsult,
  findOrderForBuyer,
  getDb,
  hasDatabase,
  OrderError,
  placeOrder,
  RATE_LIMITS,
  releaseAttempt,
  reserveAttempt,
} from "@mfg/db";
// 이메일·휴대폰 형식
import { EMAIL_PATTERN, PHONE_PATTERN } from "@/shared/lib";
// 요청자 IP 읽기
import { clientIp } from "@/shared/lib/server";
// 판매 정보 캐시 태그(다른 엔티티에 열어 둔 공개 API)
import { MERCH_TAG } from "@/entities/product/@x/order";
// 로그인한 회원 번호 읽기(다른 엔티티에 열어 둔 공개 API)
import { getSessionUserId } from "@/entities/member/@x/order";
// 주문 관련 타입
import type { OrderSummary, PlaceOrderRequest, Result } from "../model/types";

/** DB가 없을 때의 안내 */
const NO_DB = "지금은 주문 서버에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.";
/** 모의 결제로 주문을 만든다. 금액과 재고는 서버가 다시 확인한다. */

export async function placeOrderAction(request: PlaceOrderRequest): Promise<Result<OrderSummary>> {
  // 구매자 정보를 먼저 확인한다: 이름·주소·휴대폰 형식
  const { buyer } = request;
  if (!buyer.name.trim() || !buyer.address.trim() || !PHONE_PATTERN.test(buyer.phone.trim())) {
    return { ok: false, message: "받는 분, 휴대폰 번호, 배송 주소를 확인해 주세요." };
  }
  // 이메일은 있으면 형식을 확인한다.
  if (buyer.email.trim() && !EMAIL_PATTERN.test(buyer.email.trim())) {
    return { ok: false, message: "이메일 주소 형식을 확인해 주세요." };
  }
  // DB가 없으면 안내한다.
  if (!hasDatabase()) return { ok: false, message: NO_DB };

  let order: Awaited<ReturnType<typeof placeOrder>>;
  // 주문을 만든다.
  try {
    order = await placeOrder(getDb(), {
      // 로그인한 회원이면 회원 번호를 붙인다.
      userId: await getSessionUserId(),
      // 줄은 최대 50개까지 받는다.
      lines: request.lines.slice(0, 50),
      // 구매자 정보는 앞뒤 공백을 지우고 길이를 제한한다.
      buyer: {
        name: buyer.name.trim().slice(0, 50),
        phone: buyer.phone.trim(),
        email: buyer.email.trim().slice(0, 120),
        address: buyer.address.trim().slice(0, 200),
        memo: buyer.memo.trim().slice(0, 200),
      },
      // 알려진 결제 수단이 아니면 카드로 본다.
      payment: ["card", "transfer", "easy"].includes(request.payment) ? request.payment : "card",
      // 제출 번호는 영문·숫자·하이픈 8~64자일 때만 받는다(같은 번호로 다시 보내면 주문이 두 번 생기지 않는다).
      submissionId: /^[A-Za-z0-9-]{8,64}$/.test(request.submissionId ?? "") ? request.submissionId : null,
    });
    // 주문 규칙 위반(재고 부족 등)은 안내 문구를 그대로 보여 준다.
  } catch (error) {
    if (error instanceof OrderError) return { ok: false, message: error.message };
    // 그 밖의 오류는 로그를 남기고
    // 커밋 응답만 끊겼을 수도 있어(주문은 저장됨) 결과를 모른다고 알린다. 화면은 같은 제출 번호로 다시 보낸다.
    console.error("[order] 주문 실패", error);
    return { ok: false, message: "주문을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.", uncertain: true };
  }
  // 재고가 바뀌었다
  updateTag(MERCH_TAG);
  return { ok: true, data: { id: order.id, status: order.status, total: order.total, lines: [] } };
}
/**
 * 비회원 주문 조회. 주문 번호(하루 100만 개)를 차례로 넣어 남의 주문을 찾지 못하게,
 * 같은 IP에서 맞지 않는 조회가 10분에 10번이면 잠시 막는다.
 */

export async function lookupOrderAction(id: string, name: string): Promise<Result<OrderSummary | null>> {
  if (!hasDatabase()) return { ok: false, message: NO_DB };
  const db = getDb();
  // 요청자 IP로 시도 제한 키를 만든다.
  const ip = await clientIp();
  // 실패 자리를 먼저 잡고 센다(동시에 몰려도 한도를 넘지 못하게). 찾으면 그 자리를 지운다.
  const key = ip ? attemptKey("lookup", ip) : null;
  const reserved = key ? await reserveAttempt(db, key, RATE_LIMITS.orderLookup) : null;
  // 한도를 넘으면 막는다.
  if (key && reserved === null) {
    return { ok: false, message: "맞지 않는 조회가 많아 10분 동안 막았습니다. 주문 번호와 받는 분 이름을 확인한 뒤 잠시 뒤 다시 시도해 주세요." };
  }
  // 주문 번호·이름을 길이 제한 안에서 조회한다.
  const order = await findOrderForBuyer(db, String(id).slice(0, 40), String(name).slice(0, 50));
  // 못 찾으면 잡아 둔 자리가 그대로 실패 기록이 된다
  if (!order) return { ok: true, data: null };
  // 찾았으면 잡아 둔 자리를 돌려준다.
  if (reserved !== null) await releaseAttempt(db, reserved);
  // 찾은 주문의 요약(상품 줄, 조립 여부, 상태 이력)을 돌려준다.
  return {
    ok: true,
    data: {
      id: order.id,
      status: order.status,
      total: order.total,
      lines: order.lines.map((l) => ({ name: l.name, price: l.price, quantity: l.quantity })),
      assembly: order.assembly,
      events: order.events.map((e) => ({ status: e.status, createdAt: e.createdAt.toISOString() })),
    },
  };
}

/** 상담을 신청하는 서버 액션 */
export async function createConsultAction(input: {
  productSlug: string | null;
  name: string;
  phone: string;
  preferredDate: string;
  message: string;
}): Promise<Result<null>> {
  // 이름과 휴대폰 형식을 확인한다.
  if (!input.name.trim() || !PHONE_PATTERN.test(input.phone.trim())) {
    return { ok: false, message: "이름과 휴대폰 번호를 확인해 주세요." };
  }
  // DB가 없으면 안내한다.
  if (!hasDatabase()) return { ok: false, message: NO_DB };
  // 신청으로 DB를 채우지 못하게 한 IP에서 1시간에 5번까지 받는다.
  const db = getDb();
  const ip = await clientIp();
  // 요청자 IP로 시도 제한 키를 만든다.
  // 자리를 먼저 잡고 센다(동시에 몰려도 한도를 넘지 못하게).
  const key = ip ? attemptKey("consult", ip) : null;
  if (key && (await reserveAttempt(db, key, RATE_LIMITS.consult)) === null) {
    return { ok: false, message: "상담 신청이 많아 잠시 막았습니다. 1시간 뒤 다시 신청해 주세요." };
  }
  // 카탈로그에 있는 상품이면 slug를 남긴다.
  const product = input.productSlug ? getProductBySlug(input.productSlug) : undefined;
  // 상담을 저장한다(이름 50자, 내용 500자까지, 날짜는 YYYY-MM-DD 모양일 때만).
  await createConsult(db, {
    productSlug: product?.slug ?? null,
    name: input.name.trim().slice(0, 50),
    phone: input.phone.trim(),
    preferredDate: /^\d{4}-\d{2}-\d{2}$/.test(input.preferredDate) ? input.preferredDate : null,
    message: input.message.trim().slice(0, 500),
  });
  return { ok: true, data: null };
}
