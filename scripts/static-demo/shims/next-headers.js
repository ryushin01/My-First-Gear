/**
 * 정적 데모 빌드에서 next/headers를 대신한다. 쿠키는 브라우저 document.cookie를 읽고 쓰며, 요청 헤더는 없다.
 * 브라우저 쿠키 전부를 {이름 → 값} 지도로 읽는다.
 */
function readAll() {
  // 브라우저가 아니면(빌드 중) 빈 지도
  if (typeof document === "undefined") return new Map();
  return new Map(
    document.cookie
      .split("; ")
      .filter(Boolean)
      .map((pair) => {
        const at = pair.indexOf("=");
        return [decodeURIComponent(pair.slice(0, at)), pair.slice(at + 1)];
      }),
  );
}

/** 쿠키 저장소 흉내: next/headers의 cookies()가 돌려주는 모양과 같게 만든다. */
const jar = {
  // 이름으로 쿠키 하나 읽기
  get(name) {
    const value = readAll().get(name);
    return value === undefined ? undefined : { name, value };
  },
  // 쿠키 전부 읽기
  getAll() {
    return [...readAll()].map(([name, value]) => ({ name, value }));
  },
  // 쿠키가 있는지
  has(name) {
    return readAll().has(name);
  },
  // 쿠키 쓰기: 경로·같은 사이트 정책·유효 시간 옵션을 받는다.
  set(name, value, options = {}) {
    // 브라우저가 아니면 아무것도 하지 않는다.
    if (typeof document === "undefined") return;
    // 이름은 인코딩하고 기본 경로는 /, 기본 같은 사이트 정책은 lax
    const parts = [`${encodeURIComponent(name)}=${value}`, `path=${options.path ?? "/"}`, `samesite=${options.sameSite ?? "lax"}`];
    // 유효 시간이 있으면 붙이고
    if (options.maxAge !== undefined) parts.push(`max-age=${options.maxAge}`);
    // https 주소에서는 secure를 붙인다.
    if (location.protocol === "https:") parts.push("secure");
    // 브라우저 쿠키에 적는다.
    document.cookie = parts.join("; ");
  },
  // 쿠키 지우기: 유효 시간 0으로 덮어쓴다.
  delete(name) {
    jar.set(name, "", { maxAge: 0 });
  },
};

/** cookies(): 위 쿠키 저장소를 돌려준다. */
export async function cookies() {
  return jar;
}

/** headers(): 요청 헤더가 없으므로 빈 헤더를 돌려준다. */
export async function headers() {
  return new Headers();
}
