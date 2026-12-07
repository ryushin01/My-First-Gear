/**
 * 어드민 세션 쿠키. HMAC으로 서명해 위조를 막는다. (Web Crypto라 proxy와 서버 모두에서 쓴다)
 * 쿠키 이름
 */
export const SESSION_COOKIE = "mfg_admin";
/** 유효 시간(8시간) */
export const SESSION_TTL_SECONDS = 60 * 60 * 8;

/** 서명에 쓰는 비밀값을 정한다. */
function secret(): string {
  const value = process.env.MFG_ADMIN_SECRET;
  // 환경 변수가 있으면 그것을 쓴다.
  // 운영(Vercel)에서는 꼭 있어야 한다. 이 컴퓨터에서 띄운 빌드(pnpm start)는 .env 없이도 데모로 열리게 로컬 전용 값을 쓴다.
  if (value) return value;
  if (process.env.NODE_ENV === "production" && process.env.VERCEL) throw new Error("MFG_ADMIN_SECRET이 필요합니다.");
  return "dev-only-admin-secret";
}

/** 문자열의 HMAC-SHA256 서명을 만든다. */
async function hmac(data: string): Promise<string> {
  // 비밀값으로 서명 키를 만들고
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret()), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  // 데이터에 서명해
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(data));
  // 주소에 써도 안전한 base64url 글자로 돌려준다.
  return Buffer.from(signature).toString("base64url");
}

/** 세션 값을 만든다: "만료 시각.서명" */
export async function createSessionValue(now = Date.now()): Promise<string> {
  // 만료 시각은 지금 + 유효 시간
  const expires = String(now + SESSION_TTL_SECONDS * 1000);
  return `${expires}.${await hmac(expires)}`;
}

/** 세션 값을 검증한다. */
export async function verifySessionValue(value: string | undefined, now = Date.now()): Promise<boolean> {
  // 값이 없으면 실패
  if (!value) return false;
  // 만료 시각과 서명으로 나누어
  const [expires, signature] = value.split(".");
  // 둘 중 하나가 없거나 이미 만료되었으면 실패
  if (!expires || !signature || Number(expires) < now) return false;
  // 같은 만료 시각으로 서명을 다시 만들어
  const expected = await hmac(expires);
  // 길이가 다르면 실패
  if (expected.length !== signature.length) return false;
  // 글자마다 XOR로 모아 비교해 서명 비교에 걸리는 시간이 일정하게 한다.
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ signature.charCodeAt(i);
  return diff === 0;
}
