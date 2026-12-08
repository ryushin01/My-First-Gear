// DB 질의 통합 시험: 로컬 PGlite 서버에 실제 마이그레이션·시드를 적용하고 판매 정보, 주문, 회원, 후기, 세션, 시도 제한을 검사한다.
// 시험마다 resetDemoData로 시드 상태로 되돌려 서로 영향을 주지 않는다.
// 로컬 DB 서버를 띄우는 스크립트(JS 모듈이라 타입이 없다).
// @ts-expect-error 로컬 DB 스크립트는 JS 모듈이다
import { startLocalDb } from "../scripts/local-db.mjs";
// 카탈로그의 상품 목록과 조회 함수
import { inArray, sql } from "drizzle-orm";
import { getProductById, products } from "@mfg/catalog";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createDb } from "./client";
import { productMerch } from "./schema";
import { applyMerch, listMerch, updateMerch } from "./merch";
import { dashboardStats, findOrderForBuyer, listOrders, OrderError, placeOrder, updateOrderStatus } from "./orders";
import { createConsult, listConsults } from "./consults";
import { resetDemoData } from "./reset";
import { seedDemoOrders } from "./demoOrders";

/** 시험용 DB 서버, 연결, 닫기 함수 */
let server: { url: string; stop: () => Promise<void> };
let db: ReturnType<typeof createDb>["db"];
let close: () => Promise<void>;

// 시험을 시작하기 전에 DB 서버를 한 번 띄우고 연결한다(느릴 수 있어 60초까지 기다린다).
beforeAll(async () => {
  server = await startLocalDb();
  ({ db, close } = createDb(server.url));
}, 60_000);

// 모두 끝나면 연결과 서버를 닫는다.
afterAll(async () => {
  await close?.();
  await server?.stop();
});

// 시험마다 데이터를 시드 상태로 되돌린다.
beforeEach(async () => {
  await resetDemoData(db);
});

/** 주문에 쓰는 구매자 정보(공통) */
const buyer = { name: "김기어", phone: "010-1234-5678", email: "", address: "서울시 가상구 데모로 1", memo: "" };

// 판매 정보
describe("판매 정보", () => {
  // 시드 마이그레이션으로 모든 상품이 들어 있다.
  it("시드 마이그레이션으로 모든 상품이 들어 있다", async () => {
    expect(await listMerch(db)).toHaveLength(products.length);
    // 시드 후기 2개가 들어 있다.
    expect(await listReviews(db, "p-cpu-001")).toHaveLength(2);
  });

  // 판매 정보 행이 없는 새 상품도 어드민에서 저장하고 주문할 수 있다.
  it("판매 정보 행이 없는 새 상품도 어드민에서 저장하고 주문할 수 있다", async () => {
    // 행을 지워 "카탈로그에는 있고 DB에는 없는" 상태를 만든다.
    await db.delete(productMerch).where(inArray(productMerch.productId, ["p-gpu-007", "p-v-sonos-arc-ultra"]));
    // 없는 행에 재고만 저장해도 카탈로그 값으로 채워져 만들어진다.
    const saved = await updateMerch(db, "p-gpu-007", { stock: 2 });
    expect(saved).toMatchObject({ productId: "p-gpu-007", price: 5_290_000, stock: 2, visible: true });
    // 카탈로그에도 없는 상품은 만들지 않는다.
    expect(await updateMerch(db, "p-unknown", { stock: 1 })).toBeUndefined();

    // 행이 없던 상품도 주문할 수 있고
    const order = await placeOrder(db, { lines: [{ itemId: "p-v-sonos-arc-ultra", quantity: 1 }], buyer, payment: "card" });
    expect(order.subtotal).toBe(1_390_000);
    const row = (await listMerch(db)).find((m) => m.productId === "p-v-sonos-arc-ultra");
    // 재고는 카탈로그 재고에서 1 줄어든다.
    expect(row?.stock).toBe(getProductById("p-v-sonos-arc-ultra")!.stock - 1);
  });

  // 가격을 바꾸고 숨기면 카탈로그에 반영된다.
  it("가격을 바꾸고 숨기면 카탈로그에 반영된다", async () => {
    await updateMerch(db, "p-ssd-001", { price: 199_000 });
    await updateMerch(db, "p-kb-001", { visible: false });
    // DB 값을 카탈로그에 덮어씌운 결과
    const products = applyMerch(await listMerch(db));
    expect(products.find((p) => p.id === "p-ssd-001")?.price).toBe(199_000);
    expect(products.some((p) => p.id === "p-kb-001")).toBe(false);
  });
});

// 주문
describe("주문", () => {
  // DB 가격으로 다시 계산하고 재고를 줄인다.
  it("DB 가격으로 다시 계산하고 재고를 줄인다", async () => {
    // 어드민이 가격을 바꾼 상태에서
    await updateMerch(db, "p-ssd-001", { price: 100_000 });
    const order = await placeOrder(db, {
      lines: [
        { itemId: "p-ssd-001", quantity: 2 },
        { itemId: "svc-assembly", quantity: 5 },
      ],
      buyer,
      payment: "card",
    });
    // 총액은 DB 가격 기준: SSD 2개 + 조립 서비스(수량은 1번으로 고정 30,000원)
    expect(order.subtotal).toBe(200_000 + 30_000);
    // 합계가 충분히 커서 배송비는 무료
    expect(order.shipping).toBe(0);
    // 조립 서비스가 있으면 처음 상태가 "조립 중"이다.
    expect(order.status).toBe("assembling");
    const merch = await listMerch(db);
    // 재고가 2 줄었다(시드 재고 76).
    expect(merch.find((m) => m.productId === "p-ssd-001")?.stock).toBe(76 - 2);

    // 주문 번호는 대소문자·앞뒤 공백을 무시하고 구매자 이름으로 찾는다.
    const found = await findOrderForBuyer(db, order.id.toLowerCase(), " 김기어 ");
    expect(found?.lines).toHaveLength(2);
    // 이름이 다르면 찾지 못한다.
    expect(await findOrderForBuyer(db, order.id, "다른사람")).toBeUndefined();
  });

  // 재고보다 많이 주문하거나 품절·상담 상품은 거절한다.
  it("재고보다 많이 주문하거나 품절·상담 상품은 거절한다", async () => {
    // 재고 초과
    await expect(placeOrder(db, { lines: [{ itemId: "p-case-001", quantity: 99 }], buyer, payment: "card" })).rejects.toThrow(OrderError);
    // 품절 상품
    await expect(placeOrder(db, { lines: [{ itemId: "p-con-001", quantity: 1 }], buyer, payment: "card" })).rejects.toThrow(/재고/);
    // 상담으로만 파는 상품(차량 등)
    await expect(placeOrder(db, { lines: [{ itemId: "p-car-002", quantity: 1 }], buyer, payment: "card" })).rejects.toThrow(/상담/);
    // 거절된 주문은 하나도 남지 않는다.
    expect(await listOrders(db)).toHaveLength(0);
  });

  // 상태를 바꾸고 대시보드에 집계된다.
  it("상태를 바꾸고 대시보드에 집계된다", async () => {
    const order = await placeOrder(db, { lines: [{ itemId: "p-mem-001", quantity: 1 }], buyer, payment: "card" });
    await updateOrderStatus(db, order.id, "shipped");
    // 상담 신청도 하나 넣어
    await createConsult(db, { productSlug: "genesis-g80", name: "김기어", phone: "010-1111-2222", preferredDate: null, message: "" });
    // 대시보드가 24시간 주문, 매출, 새 상담을 센다.
    const stats = await dashboardStats(db);
    expect(stats.ordersLast24h).toBe(1);
    expect(stats.revenue).toBe(order.total);
    expect(stats.newConsults).toBe(1);
    expect((await listConsults(db))[0].productSlug).toBe("genesis-g80");
  });
});

// 회원 기능 시험에 쓰는 가져오기(앞쪽 시험과 나누려고 여기에 둔다)
import { authenticate, AuthError, createUser, verifyPassword } from "./auth";
import {
  answerInquiry,
  CommunityError,
  createInquiry,
  createQuestion,
  createReview,
  listInquiriesByUser,
  listQuestions,
  listReviews,
  maskName,
} from "./community";
import { listOrdersByUser, listSavedBuilds, listWishlist, saveBuild, toggleWish } from "./mypage";
import { DEMO_MEMBER } from "./seed";

// 회원
describe("회원", () => {
  // 데모 회원으로 로그인한다.
  it("데모 회원으로 로그인한다", async () => {
    // 시드 해시가 데모 비밀번호와 맞고
    expect(await verifyPassword("demo1234", DEMO_MEMBER.passwordHash)).toBe(true);
    // 이메일은 대소문자를 구분하지 않고 로그인된다.
    expect((await authenticate(db, "DEMO@myfirstgear.dev", "demo1234"))?.name).toBe("김기어");
    // 비밀번호가 틀리면 null
    expect(await authenticate(db, DEMO_MEMBER.email, "wrong")).toBeNull();
  });

  // 같은 이메일로 두 번 가입할 수 없다.
  it("같은 이메일로 두 번 가입할 수 없다", async () => {
    const user = await createUser(db, { email: "new@example.com", name: "새회원", password: "password1" });
    // 시드 회원이 3명이라 새 회원 id는 3보다 크다.
    expect(user.id).toBeGreaterThan(3);
    // 대소문자만 다른 같은 이메일도 막는다.
    await expect(createUser(db, { email: "NEW@example.com", name: "또", password: "password1" })).rejects.toThrow(AuthError);
  });
});

// 후기·Q&A·문의
describe("후기·Q&A·문의", () => {
  // 후기는 상품마다 한 번만 쓰고 이름은 가린다.
  it("후기는 상품마다 한 번만 쓰고 이름은 가린다", async () => {
    await createReview(db, { productId: "p-ssd-001", userId: 1, rating: 5, body: "빠릅니다" });
    // 같은 회원이 같은 상품에 또 쓰면 오류
    await expect(createReview(db, { productId: "p-ssd-001", userId: 1, rating: 4, body: "다시" })).rejects.toThrow(CommunityError);
    const list = await listReviews(db, "p-ssd-001");
    // 목록에는 가린 이름이 나온다.
    expect(list[0].author).toBe("김**");
    expect(maskName("A")).toBe("*");
  });

  // 질문과 1:1 문의에 답변한다.
  it("질문과 1:1 문의에 답변한다", async () => {
    await createQuestion(db, { productId: "p-ssd-001", userId: 1, body: "방열판 있나요?" });
    // 시드 질문에는 답변이 이미 달려 있다.
    expect((await listQuestions(db, "p-case-001"))[0].answer).toContain("450mm");
    // 문의를 만들고 답변을 달면
    const inquiry = await createInquiry(db, { userId: 1, category: "delivery", title: "배송 문의", body: "언제 오나요?" });
    await answerInquiry(db, inquiry.id, "내일 도착합니다.");
    // 내 문의 목록에서 답변이 보인다.
    expect((await listInquiriesByUser(db, 1))[0].answer).toBe("내일 도착합니다.");
  });
});

// 마이페이지
describe("마이페이지", () => {
  // 회원 주문, 찜, 저장한 견적
  it("회원 주문, 찜, 저장한 견적", async () => {
    await placeOrder(db, { userId: 1, lines: [{ itemId: "p-mem-001", quantity: 1 }], buyer, payment: "card" });
    expect(await listOrdersByUser(db, 1)).toHaveLength(1);
    // 찜은 누르면 켜지고(true) 다시 누르면 꺼진다(false).
    expect(await toggleWish(db, 1, "p-watch-001")).toBe(true);
    expect(await listWishlist(db, 1)).toEqual(["p-watch-001"]);
    expect(await toggleWish(db, 1, "p-watch-001")).toBe(false);
    // 저장한 견적 목록에서 이름으로 확인한다.
    await saveBuild(db, { userId: 1, name: "게임용", encoded: "cpu:p-cpu-001|svc-assembly", total: 719_000 });
    expect((await listSavedBuilds(db, 1))[0].name).toBe("게임용");
  });
});

// 후기 집계와 주문 취소·조회, 회원 세션·시도 제한·재입고 함수를 가져온다.
import { reviewStats } from "./community";
import { cancelOrderByUser, getOrder } from "./orders";
import {
  attemptKey,
  createSession,
  deleteSession,
  getMemberState,
  getSessionUser,
  isLockedOut,
  listRestockByUser,
  RATE_LIMITS,
  purgeStaleRecords,
  recordAttempt,
  releaseAttempt,
  reserveAttempt,
  requestRestock,
  restockCounts,
  saveMemberBuild,
  saveMemberCart,
} from "./member";

// 세션과 로그인 시도 제한
describe("세션과 로그인 시도 제한", () => {
  // 세션을 지우면 바로 무효가 된다.
  it("세션을 지우면 바로 무효가 된다", async () => {
    const session = await createSession(db, 1, 3600);
    expect(await getSessionUser(db, session.id)).toBe(1);
    await deleteSession(db, session.id);
    expect(await getSessionUser(db, session.id)).toBeNull();
  });

  // 10분 안에 다섯 번 틀리면 잠기고, 성공하면 풀린다.
  it("10분 안에 다섯 번 틀리면 잠기고, 성공하면 풀린다", async () => {
    const key = attemptKey("member", "demo@myfirstgear.dev");
    // 네 번 틀린 것까지는 잠기지 않는다.
    for (let i = 0; i < 4; i++) await recordAttempt(db, key, false);
    expect(await isLockedOut(db, key)).toBe(false);
    // 다섯 번째에 잠긴다.
    await recordAttempt(db, key, false);
    expect(await isLockedOut(db, key)).toBe(true);
    // 성공하면 풀린다.
    await recordAttempt(db, key, true);
    expect(await isLockedOut(db, key)).toBe(false);
  });
});

// 장바구니·견적 동기화, 재입고 알림, 후기 집계
describe("장바구니·견적 동기화, 재입고 알림, 후기 집계", () => {
  // 회원 상태를 저장하고 읽는다.
  it("회원 상태를 저장하고 읽는다", async () => {
    await saveMemberCart(db, 1, [{ productId: "p-ssd-001", quantity: 2 }]);
    await saveMemberBuild(db, 1, { parts: { cpu: "p-cpu-001" }, services: ["svc-assembly"] });
    const state = await getMemberState(db, 1);
    expect(state?.cart).toEqual([{ productId: "p-ssd-001", quantity: 2 }]);
    expect(state?.build?.parts.cpu).toBe("p-cpu-001");
  });

  // 재입고 알림을 신청하고 상품별로 센다.
  it("재입고 알림을 신청하고 상품별로 센다", async () => {
    await requestRestock(db, 1, "p-con-001");
    // 같은 회원이 두 번 신청해도 한 번만 센다.
    await requestRestock(db, 1, "p-con-001");
    await requestRestock(db, 2, "p-con-001");
    expect(await listRestockByUser(db, 1)).toEqual(["p-con-001"]);
    expect((await restockCounts(db))["p-con-001"]).toBe(2);
  });

  // DB 후기를 상품별로 집계한다 (시드 후기).
  it("DB 후기를 상품별로 집계한다 (시드 후기)", async () => {
    expect((await reviewStats(db))["p-cpu-001"]).toEqual({ count: 2, sum: 9 });
  });
});

// 주문 취소와 상태 이력
describe("주문 취소와 상태 이력", () => {
  // 결제 완료 주문은 회원이 취소하고 재고가 돌아온다.
  it("결제 완료 주문은 회원이 취소하고 재고가 돌아온다", async () => {
    const order = await placeOrder(db, { userId: 1, lines: [{ itemId: "p-ssd-001", quantity: 3 }], buyer, payment: "card" });
    // 다른 회원은 취소하지 못한다.
    expect((await cancelOrderByUser(db, 2, order.id)).ok).toBe(false);
    // 주문한 회원은 취소할 수 있다.
    expect((await cancelOrderByUser(db, 1, order.id)).ok).toBe(true);
    const saved = await getOrder(db, order.id);
    // 상태가 취소로 바뀌고 이력에 결제 완료·취소가 남는다.
    expect(saved?.status).toBe("cancelled");
    expect(saved?.events.map((e) => e.status)).toEqual(["paid", "cancelled"]);
    // 재고가 원래대로(76) 돌아온다.
    expect((await listMerch(db)).find((m) => m.productId === "p-ssd-001")?.stock).toBe(76);
  });

  // 조립이 시작된 주문은 취소할 수 없다.
  it("조립이 시작된 주문은 취소할 수 없다", async () => {
    const order = await placeOrder(db, {
      userId: 1,
      lines: [
        { itemId: "p-mem-001", quantity: 1 },
        { itemId: "svc-assembly", quantity: 1 },
      ],
      buyer,
      payment: "card",
    });
    expect(order.status).toBe("assembling");
    expect((await cancelOrderByUser(db, 1, order.id)).ok).toBe(false);
  });
});

// 주문·재고 정합성
describe("주문·재고 정합성", () => {
  // 상품 재고를 읽는 도우미
  const stockOf = async (id: string) => (await listMerch(db)).find((m) => m.productId === id)!.stock;

  // 같은 상품을 여러 줄로 보내도 합친 수량으로 재고를 확인하고 한 줄로 저장한다.
  it("같은 상품을 여러 줄로 보내도 합친 수량으로 재고를 확인하고 한 줄로 저장한다", async () => {
    // 재고를 4로 맞추고
    await updateMerch(db, "p-case-001", { stock: 4 });
    // 3개짜리 줄을 두 번 보내면 합이 6이라
    const twice = [
      { itemId: "p-case-001", quantity: 3 },
      { itemId: "p-case-001", quantity: 3 },
    ];
    // 재고 부족으로 거절되고, 재고는 그대로다.
    await expect(placeOrder(db, { lines: twice, buyer, payment: "card" })).rejects.toThrow(/재고가 부족합니다/);
    expect(await stockOf("p-case-001")).toBe(4);

    // 1개 + 2개로 나눠 보내면 합이 3이라 통과해
    const order = await placeOrder(db, {
      lines: [
        { itemId: "p-case-001", quantity: 1 },
        { itemId: "p-case-001", quantity: 2 },
      ],
      buyer,
      payment: "card",
    });
    // 주문 줄은 수량 3 하나로 합쳐 저장되고
    expect((await getOrder(db, order.id))?.lines).toEqual([expect.objectContaining({ itemId: "p-case-001", quantity: 3 })]);
    // 재고는 1 남는다.
    expect(await stockOf("p-case-001")).toBe(1);
  });

  // 조립 서비스는 여러 번 보내도 한 번만 청구한다.
  it("조립 서비스는 여러 번 보내도 한 번만 청구한다", async () => {
    const order = await placeOrder(db, {
      lines: [
        { itemId: "p-mem-001", quantity: 1 },
        { itemId: "svc-assembly", quantity: 1 },
        { itemId: "svc-assembly", quantity: 3 },
      ],
      buyer,
      payment: "card",
    });
    // 상품 가격 + 조립 서비스 30,000원 한 번만
    const memory = (await listMerch(db)).find((m) => m.productId === "p-mem-001")!;
    expect(order.subtotal).toBe(memory.price + 30_000);
  });

  // 주문 번호가 겹치면 새 번호로 다시 넣는다.
  it("주문 번호가 겹치면 새 번호로 다시 넣는다", async () => {
    const first = await placeOrder(db, { lines: [{ itemId: "p-mem-001", quantity: 1 }], buyer, payment: "card" });
    // 첫 번호가 겹친 것처럼 처음 두 번호를 같은 값으로 만든다.
    const ids = [first.id, "MFG-000000-000001"];
    // 번호 만드는 함수를 바꿔 끼워 겹침을 흉내 낸다.
    const second = await placeOrder(db, { lines: [{ itemId: "p-mem-001", quantity: 1 }], buyer, payment: "card" }, () => ids.shift()!);
    // 겹친 번호를 건너뛰고 다음 번호로 저장된다.
    expect(second.id).toBe("MFG-000000-000001");
  });

  // 회원이 두 번 취소해도 재고는 한 번만 돌아온다.
  it("회원이 두 번 취소해도 재고는 한 번만 돌아온다", async () => {
    const before = await stockOf("p-ssd-001");
    const order = await placeOrder(db, { userId: 1, lines: [{ itemId: "p-ssd-001", quantity: 2 }], buyer, payment: "card" });
    expect((await cancelOrderByUser(db, 1, order.id)).ok).toBe(true);
    // 두 번째 취소는 안내 문구와 함께 거절된다.
    expect(await cancelOrderByUser(db, 1, order.id)).toEqual({ ok: false, message: "이미 취소한 주문입니다." });
    expect(await stockOf("p-ssd-001")).toBe(before);
  });

  // 어드민이 취소하면 재고가 돌아오고, 취소한 주문과 같은 상태로는 바꾸지 않는다.
  it("어드민이 취소하면 재고가 돌아오고, 취소한 주문과 같은 상태로는 바꾸지 않는다", async () => {
    const before = await stockOf("p-mem-001");
    const order = await placeOrder(db, { lines: [{ itemId: "p-mem-001", quantity: 2 }], buyer, payment: "card" });
    // 같은 상태(결제 완료 → 결제 완료)로는 바꿀 수 없다.
    expect(await updateOrderStatus(db, order.id, "paid")).toEqual({ ok: false, reason: "same" });
    // 취소하면 재고가 돌아온다.
    expect((await updateOrderStatus(db, order.id, "cancelled")).ok).toBe(true);
    expect(await stockOf("p-mem-001")).toBe(before);
    // 취소한 주문은 다른 상태로 되살릴 수 없다.
    expect(await updateOrderStatus(db, order.id, "paid")).toEqual({ ok: false, reason: "cancelled" });
    expect(await stockOf("p-mem-001")).toBe(before);
    expect((await getOrder(db, order.id))?.events.map((e) => e.status)).toEqual(["paid", "cancelled"]);
    // 없는 주문 번호는 not-found
    expect(await updateOrderStatus(db, "MFG-000000-999999", "shipped")).toEqual({ ok: false, reason: "not-found" });
  });
});

// 같은 결제를 다시 보내면
describe("같은 결제를 다시 보내면", () => {
  // 응답이 끊겨 같은 제출 번호로 다시 오면 주문을 다시 만들지 않고 재고도 한 번만 뺀다.
  it("응답이 끊겨 같은 제출 번호로 다시 오면 주문을 다시 만들지 않고 재고도 한 번만 뺀다", async () => {
    const stock = async () => (await listMerch(db)).find((m) => m.productId === "p-ssd-001")!.stock;
    const before = await stock();
    // 같은 제출 번호(submissionId)로 같은 주문을 두 번 보낸다.
    const input = { lines: [{ itemId: "p-ssd-001", quantity: 2 }], buyer, payment: "card", submissionId: "retry-test-0001" };
    const first = await placeOrder(db, input);
    const again = await placeOrder(db, input);
    // 두 번째는 첫 주문을 그대로 돌려준다.
    expect(again.id).toBe(first.id);
    expect(await stock()).toBe(before - 2);
    // 제출 번호가 다르면 새 주문이고 재고가 한 번 더 줄어든다.
    const other = await placeOrder(db, { ...input, submissionId: "retry-test-0002" });
    expect(other.id).not.toBe(first.id);
    expect(await stock()).toBe(before - 4);
  });
});

// 시도 제한 규칙
describe("시도 제한 규칙", () => {
  // 상담·가입처럼 성공한 횟수를 세는 키는 성공해도 기록을 남겨 한도에 닿는다.
  it("상담·가입처럼 성공한 횟수를 세는 키는 성공해도 기록을 남겨 한도에 닿는다", async () => {
    const key = attemptKey("consult", "203.0.113.7");
    // 네 번까지는 한도 안
    for (let i = 0; i < 4; i++) await recordAttempt(db, key, true, false);
    expect(await isLockedOut(db, key, RATE_LIMITS.consult)).toBe(false);
    // 다섯 번째에 한도에 닿는다.
    await recordAttempt(db, key, true, false);
    expect(await isLockedOut(db, key, RATE_LIMITS.consult)).toBe(true);
  });

  // 없는 이메일도 해시를 검사하고 로그인은 실패한다(응답 시간으로 이메일 존재를 알 수 없게).
  it("없는 이메일도 해시를 검사하고 로그인은 실패한다", async () => {
    expect(await authenticate(db, "nobody@example.com", "demo1234")).toBeNull();
  });
});

// 시도 자리 잡기(동시 요청에도 한도 지키기)
describe("시도 자리 잡기(동시 요청에도 한도 지키기)", () => {
  // 성공 횟수를 세는 규칙은 한도까지 자리를 잡고, 넘치면 자기 기록을 지운다.
  it("성공 횟수를 세는 규칙은 한도까지 자리를 잡고, 넘치면 자기 기록을 지운다", async () => {
    const key = attemptKey("signup", "198.51.100.7");
    // 60분에 3번까지
    const limit = { windowMinutes: 60, max: 3, failuresOnly: false };
    const ids = [];
    // 세 번은 자리를 얻는다(기록 id가 숫자).
    for (let i = 0; i < 3; i++) ids.push(await reserveAttempt(db, key, limit));
    expect(ids.every((id) => typeof id === "number")).toBe(true);
    // 네 번째는 거절(null)되고
    expect(await reserveAttempt(db, key, limit)).toBeNull();
    // 넘친 요청의 기록은 남지 않는다(3개).
    expect(await isLockedOut(db, key, limit)).toBe(true);
  });

  // 동시에 몰려도 한도보다 많이 통과하지 못한다.
  it("동시에 몰려도 한도보다 많이 통과하지 못한다", async () => {
    const key = attemptKey("consult", "198.51.100.8");
    const limit = { windowMinutes: 60, max: 5, failuresOnly: false };
    // 열두 요청을 한꺼번에 보내도
    const results = await Promise.all(Array.from({ length: 12 }, () => reserveAttempt(db, key, limit)));
    // 통과한 것은 한도(5) 이하다.
    expect(results.filter((id) => id !== null).length).toBeLessThanOrEqual(5);
  });

  // 실패만 세는 규칙은 성공하면 잡아 둔 자리를 돌려준다.
  it("실패만 세는 규칙은 성공하면 잡아 둔 자리를 돌려준다", async () => {
    const key = attemptKey("lookup", "198.51.100.9");
    const limit = { windowMinutes: 10, max: 2, failuresOnly: true };
    // 자리를 하나 잡았다가
    const first = await reserveAttempt(db, key, limit);
    // 찾았다(실패 아님)는 뜻으로 돌려주면
    await releaseAttempt(db, first!);
    // 실패 1, 실패 2까지 다시 잡을 수 있고
    expect(await reserveAttempt(db, key, limit)).not.toBeNull();
    expect(await reserveAttempt(db, key, limit)).not.toBeNull();
    // 세 번째부터는 막힌다.
    expect(await reserveAttempt(db, key, limit)).toBeNull();
  });
});

// 기록 정리
describe("기록 정리", () => {
  // 만료된 세션과 하루 지난 시도 기록만 지운다.
  it("만료된 세션과 하루 지난 시도 기록만 지운다", async () => {
    // 살아 있는 세션과 이미 만료된 세션(유효 시간 -60초)을 만들고
    const live = await createSession(db, 1, 3600);
    const expired = await createSession(db, 1, -60);
    const key = attemptKey("lookup", "198.51.100.1");
    await recordAttempt(db, key, false);
    // 이틀 전 시도 기록을 직접 넣는다.
    await db.execute(sql`insert into login_attempts (key, ok, created_at) values (${key}, false, now() - interval '2 days')`);
    // 정리하면 세션 1개와 기록 1개만 지워진다.
    expect(await purgeStaleRecords(db)).toEqual({ sessions: 1, attempts: 1 });
    expect(await getSessionUser(db, live.id)).toBe(1);
    // 지운 것은 이틀 전 기록이고, 방금 남긴 기록은 남는다.
    expect(await getSessionUser(db, expired.id)).toBeNull();
    const left = await db.execute(sql`select created_at > now() - interval '1 hour' as recent from login_attempts where key = ${key}`);
    expect(left.rows).toEqual([{ recent: true }]);
  });
});

// 브라우저 데모 시작 데이터
describe("브라우저 데모 시작 데이터", () => {
  // 어드민에서 처리해 볼 주문 세 건(상태 여러 가지)과 상담 한 건을 넣는다.
  it("어드민에서 처리해 볼 주문 세 건(상태 여러 가지)과 상담 한 건을 넣는다", async () => {
    await seedDemoOrders(db);
    const all = await listOrders(db, {});
    // 상태가 결제 완료·준비 중·배송 중 세 가지이고
    expect(all.map((order) => order.status).sort()).toEqual(["paid", "preparing", "shipped"]);
    // 그중 두 건은 데모 회원의 주문이며
    expect(all.filter((order) => order.userId === DEMO_MEMBER.id)).toHaveLength(2);
    // 상담은 한 건이다.
    expect(await listConsults(db)).toHaveLength(1);
  });
});
