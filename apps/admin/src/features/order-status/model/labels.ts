// 주문 상태의 화면 이름, 색 표시, 선택지
// DB의 주문 상태 타입
import type { OrderStatus } from "@mfg/db";

/** 상태마다 화면에 보일 이름. 모든 상태가 빠짐없이 있어야 타입이 통과한다. */
export const orderStatusLabel: Record<OrderStatus, string> = {
  paid: "결제 완료",
  preparing: "상품 준비 중",
  assembling: "조립 중",
  shipped: "배송 중",
  delivered: "배송 완료",
  cancelled: "주문 취소",
};

/** 상태마다 Bulma 태그 색 클래스(파랑·보라·노랑·초록·연한 회색) */
export const orderStatusTag: Record<OrderStatus, string> = {
  paid: "is-info",
  preparing: "is-link",
  assembling: "is-warning",
  shipped: "is-primary",
  delivered: "is-success",
  cancelled: "is-light",
};

/** 선택 상자용 {값, 이름} 목록. 이름 표의 순서(주문 진행 순서)를 따른다. */
export const orderStatusOptions = (Object.keys(orderStatusLabel) as OrderStatus[]).map((value) => ({
  value,
  label: orderStatusLabel[value],
}));
