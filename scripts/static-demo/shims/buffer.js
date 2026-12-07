// 정적 데모 빌드의 브라우저 Buffer. Next가 넣어 주는 buffer 폴리필은 base64url을 모르므로
// (회원 비밀번호 해시·세션 토큰이 base64url) 같은 Buffer에 base64url 읽기·쓰기를 더한다.
// 실제 Buffer 폴리필
import { Buffer } from "mfg-real-buffer";

/** base64url 글자를 보통 base64 글자로 바꾼다. */
const toBase64 = (value) => value.replace(/-/g, "+").replace(/_/g, "/");

// base64url을 모르는 폴리필이면
if (!Buffer.isEncoding("base64url")) {
  // 원래 toString을 보관하고
  const { toString } = Buffer.prototype;
  // base64url로 글자를 만들 때는
  Buffer.prototype.toString = function (encoding, ...rest) {
    if (encoding !== "base64url") return toString.call(this, encoding, ...rest);
    // base64로 만든 뒤 base64url 규칙(+ → -, / → _, = 제거)으로 바꾼다.
    return toString.call(this, "base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  };
  // 원래 from을 보관하고
  const from = Buffer.from;
  // base64url 글자를 읽을 때는
  Buffer.from = function (value, encoding, ...rest) {
    // 보통 base64로 바꿔 읽는다.
    if (encoding === "base64url" && typeof value === "string") return from.call(this, toBase64(value), "base64", ...rest);
    return from.call(this, value, encoding, ...rest);
  };
}

// 같은 이름으로 내보낸다.
export { Buffer };
export default { Buffer };
