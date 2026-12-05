// 정적 데모 빌드: node scripts/static-demo/build.mjs <shop|admin>
// MFG_STATIC_DEMO=1로 Next 정적 내보내기(webpack)를 돌린 뒤, 서버 배포의 응답 헤더(next.config.ts headers)를
// Cloudflare Workers(정적 자산)의 _headers로, 서버 라우트가 하던 일을 _redirects로 옮긴다. 결과는 apps/<앱>/out.
import { spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const app = process.argv[2];
const SITES = {
  shop: "https://my-first-gear-ryushin01.ryushin01.workers.dev",
  admin: "https://my-first-gear-admin-ryushin01.ryushin01.workers.dev",
};
// 서버 라우트 대신: 공유 미리보기 주소는 바로 화면으로, 주문 상세는 정적 빈 자리(_) 화면으로 돌린다.
const REDIRECTS = {
  shop: ["/share/build /build 302", "/share/setup /setup 302"],
  admin: ["/orders/:id /orders/_ 200"],
};
// 확장자 없는 정적 파일(OG 이미지)의 형식. 정적 자산은 확장자로 형식을 정하므로 알려 준다.
const EXTRA_HEADERS = {
  shop: ["/opengraph-image", "/product/*/opengraph-image"].flatMap((path) => [path, "  Content-Type: image/png", ""]),
  admin: [],
};
if (!(app in SITES)) {
  console.error("사용법: node scripts/static-demo/build.mjs <shop|admin>");
  process.exit(1);
}

const dir = join(root, "apps", app);
const env = { ...process.env, MFG_STATIC_DEMO: "1", NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL ?? SITES[app] };
const build = spawnSync("pnpm", ["exec", "next", "build", "--webpack"], { cwd: dir, stdio: "inherit", env });
if (build.status !== 0) process.exit(build.status ?? 1);

// 서버 빌드 설정(헤더 포함)을 읽는다. 이 프로세스에는 MFG_STATIC_DEMO를 두지 않는다.
delete process.env.MFG_STATIC_DEMO;
const { default: config } = await import(pathToFileURL(join(dir, "next.config.ts")).href);
const rules = (await config.headers?.()) ?? [];
const headers = rules.flatMap((rule) => {
  const path = rule.source === "/:path*" ? "/*" : rule.source;
  return [path, ...rule.headers.map((header) => `  ${header.key}: ${header.value}`), ""];
});
writeFileSync(join(dir, "out/_headers"), [...headers, ...EXTRA_HEADERS[app]].join("\n"));
writeFileSync(join(dir, "out/_redirects"), `${REDIRECTS[app].join("\n")}\n`);
console.log(`[static-demo] ${app}: apps/${app}/out (_headers ${rules.length}개 규칙, _redirects ${REDIRECTS[app].length}줄)`);
