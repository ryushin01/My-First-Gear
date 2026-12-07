/**
 * 서버 액션 결과: 성공이면 데이터, 실패면 안내 문구
 * uncertain: 서버가 처리했는지 알 수 없는 실패(커밋 뒤 연결이 끊김 등). 같은 요청을 다시 보내야 한다.
 */
export type Result<T> = { ok: true; data: T } | { ok: false; message: string; uncertain?: true };

/** 주문 상태 값 */
export type OrderStatus = "paid" | "preparing" | "assembling" | "shipped" | "delivered" | "cancelled";

/** 상태마다 화면에 보일 이름 */
export const orderStatusLabel: Record<OrderStatus, string> = {
  paid: "결제 완료",
  preparing: "상품 준비 중",
  assembling: "조립 중",
  shipped: "배송 중",
  delivered: "배송 완료",
  cancelled: "주문 취소",
};

/** 결제 수단 값 */
export type PaymentMethod = "card" | "transfer" | "easy";

/** 결제 수단 목록(모두 모의 결제) */
export const paymentMethods: { value: PaymentMethod; label: string }[] = [
  { value: "card", label: "신용카드 (모의)" },
  { value: "transfer", label: "계좌이체 (모의)" },
  { value: "easy", label: "간편결제 (모의)" },
];

/** 구매자 정보 */
export type Buyer = { name: string; phone: string; email: string; address: string; memo: string };

/** 주문 요청: 줄(상품 id·수량), 구매자, 결제 수단 */
export type PlaceOrderRequest = {
  lines: { itemId: string; quantity: number }[];
  buyer: Buyer;
  // 결제 화면이 만든 제출 번호. 응답이 끊겨 다시 결제해도 주문이 두 번 생기지 않게 한다.
  payment: PaymentMethod;
  submissionId?: string;
};

/** 주문 요약: 조립 서비스 여부, 상태 이력, 번호, 상태, 총액, 줄(이름·가격·수량) */
export type OrderSummary = {
  assembly?: boolean;
  events?: { status: OrderStatus; createdAt: string }[];
  id: string;
  status: OrderStatus;
  total: number;
  lines: { name: string; price: number; quantity: number }[];
};
