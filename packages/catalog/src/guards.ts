// 바깥에서 온 값을 정해진 값 목록으로 좁히는 타입 가드 모음.
/**
 * value가 list에 든 값인지 확인하는 타입 가드. 폼·주소처럼 바깥에서 온 문자열을 정해진 값(주문 상태, 문의 유형 등)으로 좁힐 때 쓴다.
 * `value as OrderStatus`처럼 단언하면 검사를 빼먹어도 타입 검사가 통과하므로, 검사와 좁히기를 한 번에 한다.
 * - `const T`: 넘긴 배열의 글자 값 그대로(예: "paid" | "shipped")를 T로 추론하게 한다.
 * - 반환 타입 `value is T`: true를 돌려준 if 안에서 TypeScript가 value를 T로 본다(타입 가드).
 */
export function isOneOf<const T extends string>(list: readonly T[], value: unknown): value is T {
  // 문자열이 아니면 바로 false. some은 하나라도 같으면 true다.
  return typeof value === "string" && list.some((item) => item === value);
}
