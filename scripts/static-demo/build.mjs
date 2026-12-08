// 정적 데모 빌드: node scripts/static-demo/build.mjs <shop|admin>
// MFG_STATIC_DEMO=1로 Next 정적 내보내기(webpack)를 돌린 뒤, 서버 배포의 응답 헤더(next.config.ts headers)를
// Cloudflare Workers(정적 자산)의 _headers로, 서버 라우트가 하던 일을 _redirects로 옮긴다. 결과는 apps/<앱>/out.
// 자식 프로세스 실행 함수
import { spawnSync } from "node:child_process";
// 파일 쓰기
import { writeFileSync } from "node:fs";
// 경로 도구
import { dirname, join } from "node:path";
// 파일 경로를 주소로 바꾸는 함수(설정 파일을 동적으로 가져올 때 쓴다)
import { fileURLToPath, pathToFileURL } from "node:url";

/** 저장소 루트 */
const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
/** 빌드할 앱 이름(shop 또는 admin) */
const app = process.argv[2];
/** 앱마다 운영 주소(공유 이미지 등에 쓰는 사이트 주소의 기본값) */
const SITES = {
  shop: "https://my-first-gear-ryushin01.ryushin01.workers.dev",
  admin: "https://my-first-gear-admin-ryushin01.ryushin01.workers.dev",
};
/** 서버 라우트 대신: 공유 미리보기 주소는 바로 화면으로, 주문 상세는 정적 빈 자리(_) 화면으로 돌린다. */
const REDIRECTS = {
  // 쇼핑몰: 공유 주소는 각 화면으로 보낸다(302).
  shop: ["/share/build /build 302", "/share/setup /setup 302"],
  // 어드민: 주문 번호가 무엇이든 정적 빈 자리 화면(200)으로 돌린다.
  admin: ["/orders/:id /orders/_ 200"],
};
/** 확장자 없는 정적 파일(OG 이미지)의 형식. 정적 자산은 확장자로 형식을 정하므로 알려 준다. */
const EXTRA_HEADERS = {
  shop: ["/opengraph-image", "/product/*/opengraph-image"].flatMap((path) => [path, "  Content-Type: image/png", ""]),
  admin: [],
};
// 앱 이름이 맞지 않으면 사용법을 알리고 끝낸다.
if (!(app in SITES)) {
  console.error("사용법: node scripts/static-demo/build.mjs <shop|admin>");
  process.exit(1);
}

/** 앱 폴더 */
const dir = join(root, "apps", app);
/** 정적 데모 모드와 사이트 주소를 환경 변수로 넘긴다(이미 있는 주소는 그대로 둔다). */
const env = { ...process.env, MFG_STATIC_DEMO: "1", NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL ?? SITES[app] };
/** webpack으로 Next 빌드를 돌린다. */
const build = spawnSync("pnpm", ["exec", "next", "build", "--webpack"], { cwd: dir, stdio: "inherit", env });
// 실패하면 그 종료 코드로 끝낸다.
if (build.status !== 0) process.exit(build.status ?? 1);

// 서버 빌드 설정(헤더 포함)을 읽는다. 이 프로세스에는 MFG_STATIC_DEMO를 두지 않는다.
// 데모 모드 표시를 지우고
delete process.env.MFG_STATIC_DEMO;
/** Next 설정 파일을 가져와 */
const { default: config } = await import(pathToFileURL(join(dir, "next.config.ts")).href);
/** 응답 헤더 규칙을 읽는다. */
const rules = (await config.headers?.()) ?? [];
/** Cloudflare 정적 자산의 _headers 형식으로 바꾼다: 경로 줄과 "  이름: 값" 줄. */
const headers = rules.flatMap((rule) => {
  // Next의 모든 경로(/:path*)는 /*로 쓴다.
  const path = rule.source === "/:path*" ? "/*" : rule.source;
  return [path, ...rule.headers.map((header) => `  ${header.key}: ${header.value}`), ""];
});
// _headers와 _redirects 파일을 빌드 결과 폴더에 쓴다.
writeFileSync(join(dir, "out/_headers"), [...headers, ...EXTRA_HEADERS[app]].join("\n"));
writeFileSync(join(dir, "out/_redirects"), `${REDIRECTS[app].join("\n")}\n`);
// 결과를 알린다.
console.log(`[static-demo] ${app}: apps/${app}/out (_headers ${rules.length}개 규칙, _redirects ${REDIRECTS[app].length}줄)`);
