/** 휴대전화 형식(010-1234-5678처럼 하이픈은 선택) */
export const PHONE_PATTERN = /^01[016789]-?\d{3,4}-?\d{4}$/;
/** 이메일 형식(아주 단순한 검사) */
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** 필드별 규칙: 필수 안내 문구와 형식 검사(정규식과 안내 문구) */
export type Rules = Record<string, { required?: string; pattern?: [RegExp, string] }>;

/** 규칙에 맞지 않는 필드만 { 필드: 메시지 }로 돌려준다. */
export function validate(values: Record<string, string>, rules: Rules): Record<string, string> {
  // 오류를 모을 객체
  const errors: Record<string, string> = {};
  // 규칙마다
  for (const [field, rule] of Object.entries(rules)) {
    // 값을 앞뒤 공백을 지운 글자로 읽는다.
    const value = (values[field] ?? "").trim();
    // 비어 있으면
    if (!value) {
      // 필수 규칙이 있을 때만 오류로 하고
      if (rule.required) errors[field] = rule.required;
      // 형식 검사는 건너뛴다.
      continue;
    }
    // 값이 있는데 형식에 맞지 않으면 형식 안내 문구를 오류로 한다.
    if (rule.pattern && !rule.pattern[0].test(value)) errors[field] = rule.pattern[1];
  }
  return errors;
}
