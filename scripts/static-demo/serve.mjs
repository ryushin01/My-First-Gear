// 정적 데모 결과(apps/<앱>/out)를 Cloudflare Workers(정적 자산)처럼 띄운다: node scripts/static-demo/serve.mjs <shop|admin> [포트]
// 확장자 없는 주소는 .html로 찾고, _redirects의 200(다시 쓰기)·301/302 규칙과 _headers의 "/*" 헤더를 따른다. 데모 E2E와 로컬 미리보기용.
import { existsSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

/** 저장소 루트 */
const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
/** 앱 이름과 포트(기본: 쇼핑몰 4310, 어드민 4311) */
const app = process.argv[2];
const port = Number(process.argv[3] ?? (app === "admin" ? 4311 : 4310));
/** 빌드 결과 폴더 */
const out = join(root, "apps", app ?? "", "out");
// 빌드하지 않았으면 안내하고 끝낸다.
if (!app || !existsSync(out)) {
  console.error("먼저 node scripts/static-demo/build.mjs <shop|admin>로 빌드하세요.");
  process.exit(1);
}

/** 확장자별 응답 형식 */
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".wasm": "application/wasm",
  ".webmanifest": "application/manifest+json",
};

/** 파일을 글자로 읽는다(없으면 빈 글자). */
const read = (name) => (existsSync(join(out, name)) ? readFileSync(join(out, name), "utf8") : "");
/** _redirects: "경로 대상 상태" 세 칸 줄을 규칙으로 읽는다(:이름은 한 구간, *는 모든 글자). */
const redirects = read("_redirects")
  .split("\n")
  .map((line) => line.trim().split(/\s+/))
  .filter((parts) => parts.length === 3)
  .map(([from, to, status]) => ({ pattern: new RegExp(`^${from.replace(/:\w+/g, "[^/]+").replace(/\*/g, ".*")}$`), to, status: Number(status) }));
/** _headers: 경로 줄 아래 들여 쓴 "이름: 값" 줄들 */
const headerRules = [];
for (const line of read("_headers").split("\n")) {
  if (!line.trim()) continue;
  if (!line.startsWith("  ")) headerRules.push({ pattern: new RegExp(`^${line.trim().replace(/\*/g, ".*")}$`), headers: [] });
  else
    headerRules.at(-1)?.headers.push(
      line
        .trim()
        .split(/:\s(.*)/s)
        .slice(0, 2),
    );
}

/** 요청 경로의 파일을 찾는다: 그대로, .html, 폴더의 index.html 순서 */
function findFile(path) {
  const base = normalize(join(out, decodeURIComponent(path)));
  // 출력 폴더 밖으로 나가는 경로는 거절한다.
  if (!base.startsWith(out)) return null;
  for (const candidate of [base, `${base}.html`, join(base, "index.html")]) {
    if (existsSync(candidate) && statSync(candidate).isFile()) return candidate;
  }
  return null;
}

// 서버: 모든 요청을 처리한다.
createServer((request, response) => {
  const url = new URL(request.url ?? "/", "http://localhost");
  // 경로에 맞는 헤더 규칙을 적용한다.
  for (const rule of headerRules) {
    if (rule.pattern.test(url.pathname)) for (const [key, value] of rule.headers) response.setHeader(key, value);
  }
  let path = url.pathname;
  // 파일이 없는 경로만 리다이렉트 규칙을 적용한다.
  for (const rule of redirects) {
    if (!rule.pattern.test(path) || findFile(path)) continue;
    // 200이면 주소는 그대로 두고 다른 파일을 보여 주고(다시 쓰기)
    if (rule.status === 200) path = rule.to;
    else {
      // 301·302면 이동시킨다(검색 조건 유지).
      response.writeHead(rule.status, { location: `${rule.to}${url.search}` }).end();
      return;
    }
    break;
  }
  // 파일이 없으면 404 화면
  const file = findFile(path);
  if (!file) {
    response.writeHead(404, { "content-type": TYPES[".html"] }).end(read("404.html"));
    return;
  }
  // 형식 헤더가 없으면 확장자로 정해 파일을 보낸다.
  if (!response.hasHeader("content-type")) response.setHeader("content-type", TYPES[extname(file)] ?? "application/octet-stream");
  response.writeHead(200).end(readFileSync(file));
}).listen(port, () => console.log(`[static-demo] ${app}: http://localhost:${port}`));
