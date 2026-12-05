// 정적 데모 결과(apps/<앱>/out)를 Cloudflare Workers(정적 자산)처럼 띄운다: node scripts/static-demo/serve.mjs <shop|admin> [포트]
// 확장자 없는 주소는 .html로 찾고, _redirects의 200(다시 쓰기)·301/302 규칙과 _headers의 "/*" 헤더를 따른다. 데모 E2E와 로컬 미리보기용.
import { existsSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const app = process.argv[2];
const port = Number(process.argv[3] ?? (app === "admin" ? 4311 : 4310));
const out = join(root, "apps", app ?? "", "out");
if (!app || !existsSync(out)) {
  console.error("먼저 node scripts/static-demo/build.mjs <shop|admin>로 빌드하세요.");
  process.exit(1);
}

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

const read = (name) => (existsSync(join(out, name)) ? readFileSync(join(out, name), "utf8") : "");
const redirects = read("_redirects")
  .split("\n")
  .map((line) => line.trim().split(/\s+/))
  .filter((parts) => parts.length === 3)
  .map(([from, to, status]) => ({ pattern: new RegExp(`^${from.replace(/:\w+/g, "[^/]+").replace(/\*/g, ".*")}$`), to, status: Number(status) }));
// _headers: 경로 줄 아래 들여 쓴 "이름: 값" 줄들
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

function findFile(path) {
  const base = normalize(join(out, decodeURIComponent(path)));
  if (!base.startsWith(out)) return null;
  for (const candidate of [base, `${base}.html`, join(base, "index.html")]) {
    if (existsSync(candidate) && statSync(candidate).isFile()) return candidate;
  }
  return null;
}

createServer((request, response) => {
  const url = new URL(request.url ?? "/", "http://localhost");
  for (const rule of headerRules) {
    if (rule.pattern.test(url.pathname)) for (const [key, value] of rule.headers) response.setHeader(key, value);
  }
  let path = url.pathname;
  for (const rule of redirects) {
    if (!rule.pattern.test(path) || findFile(path)) continue;
    if (rule.status === 200) path = rule.to;
    else {
      response.writeHead(rule.status, { location: `${rule.to}${url.search}` }).end();
      return;
    }
    break;
  }
  const file = findFile(path);
  if (!file) {
    response.writeHead(404, { "content-type": TYPES[".html"] }).end(read("404.html"));
    return;
  }
  if (!response.hasHeader("content-type")) response.setHeader("content-type", TYPES[extname(file)] ?? "application/octet-stream");
  response.writeHead(200).end(readFileSync(file));
}).listen(port, () => console.log(`[static-demo] ${app}: http://localhost:${port}`));
