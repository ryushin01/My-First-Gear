// 정적 데모 빌드에서 node:crypto를 대신한다(브라우저와 빌드 중 Node 모두에서 동작).
// 저장소가 쓰는 함수만 같은 결과를 내게 만든다. scrypt는 Node 기본값(N=16384, r=8, p=1)과 같아 시드 회원 비밀번호 해시가 맞는다.
// 브라우저용 Buffer
import { Buffer } from "buffer";
// HMAC 해시
import { hmac } from "@noble/hashes/hmac.js";
// scrypt 키 만들기
import { scryptAsync } from "@noble/hashes/scrypt.js";
// SHA-256 해시
import { sha256 } from "@noble/hashes/sha2.js";

/** 글자나 바이트 배열을 바이트 배열로 바꾼다. */
const bytes = (value) => (typeof value === "string" ? new TextEncoder().encode(value) : new Uint8Array(value));

/** 무작위 바이트 */
export function randomBytes(size) {
  return Buffer.from(globalThis.crypto.getRandomValues(new Uint8Array(size)));
}

/** min 이상 max 미만의 무작위 정수 */
export function randomInt(min, max) {
  const range = max - min;
  const [value] = globalThis.crypto.getRandomValues(new Uint32Array(1));
  return min + (value % range);
}

/** 시간 차이로 알아내지 못하게 바이트열을 비교한다(길이가 다르면 오류). */
export function timingSafeEqual(a, b) {
  if (a.length !== b.length) throw new RangeError("Input buffers must have the same byte length");
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

/** scrypt: Node와 같은 기본값(N=16384, r=8, p=1)으로 비동기 계산하고 콜백으로 결과를 준다. */
export function scrypt(password, salt, keylen, callback) {
  scryptAsync(bytes(password), bytes(salt), { N: 16384, r: 8, p: 1, dkLen: keylen }).then(
    (key) => callback(null, Buffer.from(key)),
    (error) => callback(error),
  );
}

/** SHA-256·HMAC이 쓰는 "조각을 모아 마지막에 계산하는" 해시 객체를 만든다. */
function digester(make) {
  const chunks = [];
  return {
    // update: 조각을 모은다.
    update(value) {
      chunks.push(bytes(value));
      return this;
    },
    // digest: 모은 조각을 합쳐 계산하고, 인코딩이 있으면 글자로 바꾼다.
    digest(encoding) {
      const out = Buffer.from(make(Buffer.concat(chunks)));
      return encoding ? out.toString(encoding) : out;
    },
  };
}

/** sha256만 지원한다. */
export function createHash(algorithm) {
  if (algorithm !== "sha256") throw new Error(`데모 빌드는 ${algorithm} 해시를 지원하지 않습니다.`);
  return digester((data) => sha256(data));
}

/** HMAC도 sha256만 지원한다. */
export function createHmac(algorithm, key) {
  if (algorithm !== "sha256") throw new Error(`데모 빌드는 ${algorithm} HMAC을 지원하지 않습니다.`);
  return digester((data) => hmac(sha256, bytes(key), data));
}
