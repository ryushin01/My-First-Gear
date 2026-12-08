// 운영 스모크 시험: 배포한 주소에서 읽기만 해 주요 화면과 보안 헤더를 확인한다.
// Playwright 시험 도구
import { expect, test } from "@playwright/test";

/**
 * 운영 스모크 테스트: 배포 직후 실제 주소에서 읽기만 한다 (데이터를 바꾸지 않음).
 * 기본 대상은 Cloudflare Workers(정적 자산)의 정적 데모(서버 없이 브라우저 DB)다. 서버 배포(Vercel 등)를 검사하려면
 * SMOKE_SHOP_URL, SMOKE_ADMIN_URL로 주소를 바꾼다.
 */
/** 쇼핑몰 주소 */
const SHOP = process.env.SMOKE_SHOP_URL ?? "https://my-first-gear-ryushin01.ryushin01.workers.dev";
/** 어드민 주소 */
const ADMIN = process.env.SMOKE_ADMIN_URL ?? "https://my-first-gear-admin-ryushin01.ryushin01.workers.dev";

// 쇼핑몰 주요 화면이 응답한다.
test("쇼핑몰 주요 화면이 응답한다", async ({ request }) => {
  // 홈, 분류, 상품 상세, 견적, 빠른 견적, 검색, 로그인
  for (const path of ["/", "/gear/gpu", "/product/antec-torque", "/build", "/build/quick", "/search?q=AM5", "/login"]) {
    // 모두 200이어야 한다.
    expect((await request.get(SHOP + path)).status(), path).toBe(200);
  }
});

// DB(서버 DB 또는 브라우저 데모 DB)에서 시드 후기를 보여 준다.
test("DB(서버 DB 또는 브라우저 데모 DB)에서 시드 후기를 보여 준다", async ({ page }) => {
  // 상품 상세를 열어
  // 정적 데모는 브라우저가 DB(PGlite)를 처음 만드는 데 몇 초 걸린다.
  await page.goto(SHOP + "/product/antec-torque");
  // 시드 후기 문구가 보일 때까지 30초까지 기다린다.
  await expect(page.getByText("부품이 다 보여서 책상 위 오브제가 됐습니다.")).toBeVisible({ timeout: 30_000 });
});

// 검색 엔진·공유 파일과 OG 이미지
test("검색 엔진·공유 파일과 OG 이미지", async ({ request }) => {
  // robots.txt가 있고
  expect((await request.get(SHOP + "/robots.txt")).status()).toBe(200);
  // 사이트맵에 상품 주소가 들어 있으며
  expect(await (await request.get(SHOP + "/sitemap.xml")).text()).toContain(SHOP.replace(/\/$/, "") + "/product/");
  // 상품 공유 이미지(OG)가
  const og = await request.get(SHOP + "/product/antec-torque/opengraph-image");
  // 200이고
  expect(og.status()).toBe(200);
  // PNG 이미지다.
  expect(og.headers()["content-type"]).toContain("image/png");
});

// 크론 엔드포인트는 비밀 값 없이 거절한다(정적 데모에는 없다).
test("크론 엔드포인트는 비밀 값 없이 거절한다(정적 데모에는 없다)", async ({ request }) => {
  // 401(거절) 또는 404(없음)
  expect([401, 404]).toContain((await request.get(SHOP + "/api/cron/reset-demo")).status());
});

// 어드민은 로그인 화면으로 보내고 검색에 노출하지 않는다.
test("어드민은 로그인 화면으로 보내고 검색에 노출하지 않는다", async ({ request }) => {
  const res = await request.get(ADMIN + "/login");
  // 로그인 화면은 200이고
  expect(res.status()).toBe(200);
  // 검색에 노출하지 말라는 헤더가 있다.
  expect(res.headers()["x-robots-tag"]).toContain("noindex");
});

// 두 앱 모두 보안 헤더를 붙이고 프레임워크를 드러내지 않는다.
test("두 앱 모두 보안 헤더를 붙이고 프레임워크를 드러내지 않는다", async ({ request }) => {
  // 쇼핑몰 홈·결제와 어드민 로그인 화면에서
  for (const url of [SHOP + "/", SHOP + "/checkout", ADMIN + "/login"]) {
    const headers = (await request.get(url)).headers();
    // 프레임 금지, 파일 형식 추측 금지, 출처 제한 헤더가 있고
    expect(headers["content-security-policy"], url).toContain("frame-ancestors 'none'");
    expect(headers["x-frame-options"], url).toBe("DENY");
    expect(headers["x-content-type-options"], url).toBe("nosniff");
    expect(headers["referrer-policy"], url).toBe("strict-origin-when-cross-origin");
    // X-Powered-By는 없다.
    expect(headers["x-powered-by"], url).toBeUndefined();
  }
});
