// 정적 데모 빌드의 브라우저 Buffer. Next가 넣어 주는 buffer 폴리필은 base64url을 모르므로
// (회원 비밀번호 해시·세션 토큰이 base64url) 같은 Buffer에 base64url 읽기·쓰기를 더한다.
import { Buffer } from "mfg-real-buffer";

const toBase64 = (value) => value.replace(/-/g, "+").replace(/_/g, "/");

if (!Buffer.isEncoding("base64url")) {
  const { toString } = Buffer.prototype;
  Buffer.prototype.toString = function (encoding, ...rest) {
    if (encoding !== "base64url") return toString.call(this, encoding, ...rest);
    return toString.call(this, "base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  };
  const from = Buffer.from;
  Buffer.from = function (value, encoding, ...rest) {
    if (encoding === "base64url" && typeof value === "string") return from.call(this, toBase64(value), "base64", ...rest);
    return from.call(this, value, encoding, ...rest);
  };
}

export { Buffer };
export default { Buffer };
