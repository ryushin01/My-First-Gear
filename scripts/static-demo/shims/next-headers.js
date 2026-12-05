// 정적 데모 빌드에서 next/headers를 대신한다. 쿠키는 브라우저 document.cookie를 읽고 쓰며, 요청 헤더는 없다.
function readAll() {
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

const jar = {
  get(name) {
    const value = readAll().get(name);
    return value === undefined ? undefined : { name, value };
  },
  getAll() {
    return [...readAll()].map(([name, value]) => ({ name, value }));
  },
  has(name) {
    return readAll().has(name);
  },
  set(name, value, options = {}) {
    if (typeof document === "undefined") return;
    const parts = [`${encodeURIComponent(name)}=${value}`, `path=${options.path ?? "/"}`, `samesite=${options.sameSite ?? "lax"}`];
    if (options.maxAge !== undefined) parts.push(`max-age=${options.maxAge}`);
    if (location.protocol === "https:") parts.push("secure");
    document.cookie = parts.join("; ");
  },
  delete(name) {
    jar.set(name, "", { maxAge: 0 });
  },
};

export async function cookies() {
  return jar;
}

export async function headers() {
  return new Headers();
}
