// 1:1 문의 분류의 화면 이름
/** 분류 값마다 화면에 보일 이름(as const로 값 그대로 타입이 된다) */
export const inquiryCategoryLabel = {
  order: "주문·결제",
  delivery: "배송",
  assembly: "조립 서비스",
  as: "A/S",
  etc: "기타",
} as const;
