// 입력 검사 시험
import { describe, expect, it } from "vitest";
import { EMAIL_PATTERN, PHONE_PATTERN, validate, type Rules } from "./validate";

// 입력 검사
describe("입력 검사", () => {
  // 이름(필수), 휴대폰(필수·형식), 이메일(선택·형식) 규칙
  const rules: Rules = {
    name: { required: "이름을 입력해 주세요." },
    phone: { required: "휴대폰 번호를 입력해 주세요.", pattern: [PHONE_PATTERN, "010-1234-5678 형식으로 입력해 주세요."] },
    email: { pattern: [EMAIL_PATTERN, "이메일 형식이 아닙니다."] },
  };

  // 맞지 않는 칸만 메시지로 돌려주고, 앞뒤 공백은 무시한다.
  it("맞지 않는 칸만 메시지로 돌려주고, 앞뒤 공백은 무시한다", () => {
    // 공백뿐인 이름, 형식이 틀린 번호·이메일은 각각 안내 문구를 받는다.
    expect(validate({ name: "  ", phone: "02-123-4567", email: "a@b" }, rules)).toEqual({
      name: "이름을 입력해 주세요.",
      phone: "010-1234-5678 형식으로 입력해 주세요.",
      email: "이메일 형식이 아닙니다.",
    });
  });

  // 필수가 아닌 빈 칸과 형식에 맞는 값은 통과한다.
  it("필수가 아닌 빈 칸과 형식에 맞는 값은 통과한다", () => {
    // 이메일을 비워도 되고, 번호의 앞뒤 공백과 하이픈 유무는 상관없다.
    expect(validate({ name: "김기어", phone: " 01012345678 " }, rules)).toEqual({});
    // 형식에 맞는 이메일도 통과한다.
    expect(validate({ name: "김기어", phone: "010-1234-5678", email: "demo@myfirstgear.dev" }, rules)).toEqual({});
  });
});
