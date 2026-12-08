/**
 * value가 list에 든 값인지 확인하는 타입 가드. 폼·주소처럼 바깥에서 온 문자열을 정해진 값(주문 상태, 문의 유형 등)으로 좁힐 때 쓴다.
 * `value as OrderStatus`처럼 단언하면 검사를 빼먹어도 타입 검사가 통과하므로, 검사와 좁히기를 한 번에 한다.
 */
export function isOneOf<const T extends string>(list: readonly T[], value: unknown): value is T {
  return typeof value === "string" && list.some((item) => item === value);
}
