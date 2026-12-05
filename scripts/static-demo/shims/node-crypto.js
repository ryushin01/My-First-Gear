// 정적 데모 빌드에서 node:crypto를 대신한다(브라우저와 빌드 중 Node 모두에서 동작).
// 저장소가 쓰는 함수만 같은 결과를 내게 만든다. scrypt는 Node 기본값(N=16384, r=8, p=1)과 같아 시드 회원 비밀번호 해시가 맞는다.
import { Buffer } from "buffer";
import { hmac } from "@noble/hashes/hmac";
import { scryptAsync } from "@noble/hashes/scrypt";
import { sha256 } from "@noble/hashes/sha2";

const bytes = (value) => (typeof value === "string" ? new TextEncoder().encode(value) : new Uint8Array(value));

export function randomBytes(size) {
  return Buffer.from(globalThis.crypto.getRandomValues(new Uint8Array(size)));
}

export function randomInt(min, max) {
  const range = max - min;
  const [value] = globalThis.crypto.getRandomValues(new Uint32Array(1));
  return min + (value % range);
}

export function timingSafeEqual(a, b) {
  if (a.length !== b.length) throw new RangeError("Input buffers must have the same byte length");
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

export function scrypt(password, salt, keylen, callback) {
  scryptAsync(bytes(password), bytes(salt), { N: 16384, r: 8, p: 1, dkLen: keylen }).then(
    (key) => callback(null, Buffer.from(key)),
    (error) => callback(error),
  );
}

function digester(make) {
  const chunks = [];
  return {
    update(value) {
      chunks.push(bytes(value));
      return this;
    },
    digest(encoding) {
      const out = Buffer.from(make(Buffer.concat(chunks)));
      return encoding ? out.toString(encoding) : out;
    },
  };
}

export function createHash(algorithm) {
  if (algorithm !== "sha256") throw new Error(`데모 빌드는 ${algorithm} 해시를 지원하지 않습니다.`);
  return digester((data) => sha256(data));
}

export function createHmac(algorithm, key) {
  if (algorithm !== "sha256") throw new Error(`데모 빌드는 ${algorithm} HMAC을 지원하지 않습니다.`);
  return digester((data) => hmac(sha256, bytes(key), data));
}
