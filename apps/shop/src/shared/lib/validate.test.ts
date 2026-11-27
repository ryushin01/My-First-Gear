import { describe, expect, it } from "vitest";
import { EMAIL_PATTERN, PHONE_PATTERN, validate, type Rules } from "./validate";

describe("입력 검사", () => {
  const rules: Rules = {
    name: { required: "이름을 입력해 주세요." },
    phone: { required: "휴대폰 번호를 입력해 주세요.", pattern: [PHONE_PATTERN, "010-1234-5678 형식으로 입력해 주세요."] },
    email: { pattern: [EMAIL_PATTERN, "이메일 형식이 아닙니다."] },
  };

  it("맞지 않는 칸만 메시지로 돌려주고, 앞뒤 공백은 무시한다", () => {
    expect(validate({ name: "  ", phone: "02-123-4567", email: "a@b" }, rules)).toEqual({
      name: "이름을 입력해 주세요.",
      phone: "010-1234-5678 형식으로 입력해 주세요.",
      email: "이메일 형식이 아닙니다.",
    });
  });

  it("필수가 아닌 빈 칸과 형식에 맞는 값은 통과한다", () => {
    expect(validate({ name: "김기어", phone: " 01012345678 " }, rules)).toEqual({});
    expect(validate({ name: "김기어", phone: "010-1234-5678", email: "demo@myfirstgear.dev" }, rules)).toEqual({});
  });
});
