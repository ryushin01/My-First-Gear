// 쇼핑몰 기능 E2E: 검색, 빠른 견적, 비교, 회원 장바구니, 주문 취소, 로그인 제한, 검색 엔진·공유, 성능 예산 등
import { expect, test, type Page } from "@playwright/test";

/** 가입한 뒤 마이페이지로 들어가는 도우미(이메일은 시험마다 새로 만든다). */
async function signup(page: Page) {
  const email = `f-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.com`;
  await page.goto("/signup?next=/my");
  await page.getByRole("textbox", { name: "이름", exact: true }).fill("기능회원");
  await page.getByRole("textbox", { name: "이메일", exact: true }).fill(email);
  await page.getByLabel(/^비밀번호/).fill("password1");
  await page.getByLabel(/개인정보/).check();
  await page.getByRole("button", { name: "가입하기" }).click();
  await expect(page.getByRole("heading", { name: "기능회원님의 채널" })).toBeVisible();
  return email;
}

// 검색: 낱말이 모두 들어간 상품을 찾고 최근 검색어를 남긴다.
test("검색: 낱말이 모두 들어간 상품을 찾고 최근 검색어를 남긴다", async ({ page }) => {
  await page.goto("/search");
  await page.getByRole("searchbox", { name: "검색어" }).fill("AM5 메인보드");
  await page.getByRole("button", { name: "검색", exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "검색 결과" })).toHaveText('"AM5 메인보드" 검색 결과 7개'); // 1.16.0에 AM5 보드 4개가 더해짐
  // 최근 검색어
  await expect(page.getByRole("link", { name: "AM5 메인보드" })).toBeVisible();
});

// 빠른 견적: 예산과 용도로 추천받아 PC 견적으로 가져간다.
test("빠른 견적: 예산과 용도로 추천받아 PC 견적으로 가져간다", async ({ page }) => {
  await page.goto("/build/quick");
  await page.getByRole("radio", { name: "200만 원 이하" }).check();
  await page.getByRole("radio", { name: /^게임/ }).check();
  await page.getByRole("button", { name: "추천 받기" }).click();
  await expect(page.getByText(/게임용 · /)).toBeVisible();
  await page.getByRole("button", { name: "이 구성으로 PC 견적 시작" }).click();
  await expect(page).toHaveURL(/\/build$/);
  await expect(page.getByText("호환성 확인을 마쳤습니다.")).toBeVisible();
});

// 비교와 최근 본 상품: 상품 둘을 비교에 담아 표로 보고, 홈에서 최근 본 상품이 보인다.
test("비교와 최근 본 상품", async ({ page }) => {
  await page.goto("/product/sennheiser-hd-600");
  await page.getByRole("button", { name: "비교 담기" }).click();
  await page.goto("/product/sony-wh-1000xm6");
  await page.getByRole("button", { name: "비교 담기" }).click();
  await expect(page.getByRole("button", { name: "비교 담기" })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("link", { name: /비교하기 \(2\)/ }).click();
  const table = page.getByRole("table");
  await expect(table.getByRole("columnheader", { name: /젠하이저 HD 600/ })).toBeVisible();
  await expect(table.getByRole("rowheader", { name: "임피던스" })).toBeVisible();
  await page.goto("/");
  await expect(page.getByRole("region", { name: "최근 본 상품" }).getByRole("link", { name: "소니 WH-1000XM6" })).toBeVisible();
});

// 장바구니에 담긴 PC 부품끼리 호환성을 다시 알려 준다(소켓이 다른 CPU와 메인보드).
test("장바구니에 담긴 PC 부품끼리 호환성을 다시 알려 준다", async ({ page }) => {
  for (const slug of ["amd-ryzen-7-9800x3d", "asrock-z890-pro-rs"]) {
    await page.goto(`/product/${slug}`);
    await page.getByRole("button", { name: "장바구니 담기" }).click();
    await expect(page.getByRole("status").filter({ hasText: "담았습니다" })).toBeVisible();
  }
  await page.goto("/cart");
  await expect(page.getByRole("region", { name: "PC 부품 호환성" })).toContainText("소켓");
});

// 회원 장바구니는 다른 기기에서도 이어진다(다른 브라우저 컨텍스트로 로그인).
test("회원 장바구니는 다른 기기에서도 이어진다", async ({ page, browser }) => {
  const email = await signup(page);
  await page.goto("/product/samsung-990-pro-2tb");
  await page.getByRole("button", { name: "장바구니 담기" }).click();
  // 저장 대기(0.8초 디바운스)
  await page.waitForTimeout(1500);

  const other = await (await browser.newContext()).newPage();
  await other.goto("/login");
  await other.getByRole("textbox", { name: "이메일", exact: true }).fill(email);
  await other.getByLabel(/^비밀번호/).fill("password1");
  await other.getByRole("button", { name: "로그인" }).click();
  await other.waitForURL("**/my");
  await other.goto("/cart");
  await expect(other.getByRole("link", { name: "삼성전자 990 PRO 2TB" })).toBeVisible();
});

// 주문 취소와 배송 단계, 재입고 알림: 주문을 취소하고 이력을 보고, 품절 상품의 재입고 알림을 신청한다.
test("주문 취소와 배송 단계, 재입고 알림", async ({ page }) => {
  await signup(page);
  await page.goto("/product/wd-black-sn850x-1tb");
  await page.getByRole("button", { name: "장바구니 담기" }).click();
  await page.goto("/checkout");
  await page.getByLabel("받는 분").fill("기능회원");
  await page.getByLabel("휴대폰 번호").fill("010-1234-5678");
  await page.getByLabel("배송 주소").fill("서울시 가상구 데모로 1");
  await page.getByRole("button", { name: /결제하기/ }).click();
  await expect(page.getByText("주문이 접수되었습니다.")).toBeVisible();

  await page.goto("/my");
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: /주문 취소/ }).click();
  await expect(page.getByText(/주문을 취소했습니다/)).toBeVisible();
  await page.reload();
  // details 펼치기
  await page.getByText("주문 취소", { exact: true }).first().click();
  await expect(page.getByRole("listitem").filter({ hasText: "결제 완료" }).first()).toBeVisible();

  await page.goto("/product/nintendo-switch-2");
  await page.getByRole("button", { name: "재입고 알림 신청" }).click();
  await expect(page.getByRole("button", { name: "재입고 알림 신청" })).toHaveAttribute("aria-pressed", "true");
  await page.goto("/my#my-restock");
  await expect(page.getByRole("region", { name: "재입고 알림" })).toContainText("닌텐도 스위치 2");
});

// 로그인 시도 제한과 로그아웃 뒤 세션 무효화
test("로그인 시도 제한과 로그아웃 뒤 세션 무효화", async ({ page, context }) => {
  const email = await signup(page);
  const cookie = (await context.cookies()).find((c) => c.name === "authjs.session-token")!;
  await page.getByRole("button", { name: "로그아웃" }).click();
  await page.waitForURL(/\/$/);
  // 로그아웃 전 쿠키를 다시 넣어도
  await context.addCookies([cookie]);
  await page.goto("/my");
  // 세션이 지워져 들어갈 수 없다
  await expect(page).toHaveURL(/\/login/);

  // 틀린 비밀번호를 5번 넣으면
  for (let i = 0; i < 5; i++) {
    // 이전 제출이 끝나 폼이 비워진 뒤 입력한다
    await expect(page.getByRole("button", { name: "로그인" })).toBeEnabled();
    await page.getByRole("textbox", { name: "이메일", exact: true }).fill(email);
    await page.getByLabel(/^비밀번호/).fill("wrong-password");
    await page.getByRole("button", { name: "로그인" }).click();
    await expect(page.getByRole("alert").filter({ hasText: /맞지 않습니다|막았습니다/ })).toBeVisible();
  }
  await expect(page.getByRole("button", { name: "로그인" })).toBeEnabled();
  await page.getByLabel(/^비밀번호/).fill("password1");
  await page.getByRole("button", { name: "로그인" }).click();
  // 맞는 비밀번호도 잠시 막는다
  await expect(page.getByRole("alert").filter({ hasText: "막았습니다" })).toBeVisible();
});

// 검색 엔진·공유: sitemap, robots, 구조화 데이터, OG 이미지
test("검색 엔진·공유: sitemap, robots, 구조화 데이터, OG 이미지", async ({ page, request }) => {
  expect((await request.get("/robots.txt")).status()).toBe(200);
  expect(await (await request.get("/sitemap.xml")).text()).toContain("/product/antec-torque");
  for (const path of ["/opengraph-image", "/product/antec-torque/opengraph-image", "/api/og/build?b=cpu:p-cpu-001%7C"]) {
    const res = await request.get(path);
    expect(res.status(), path).toBe(200);
    expect(res.headers()["content-type"]).toContain("image/png");
  }
  await page.goto("/product/antec-torque");
  const jsonLd = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
  expect(jsonLd).toMatchObject({ "@type": "Product", name: "안텍 토크", offers: { priceCurrency: "KRW" } });
});

// 성능 예산: 홈 글꼴 700KB 이하, 홈에는 추천 상품만 싣는다.
test("성능 예산: 홈 글꼴 700KB 이하, 홈에는 추천 상품만 싣는다", async ({ page }) => {
  // 받은 글꼴 크기를 합산한다.
  let fontBytes = 0;
  page.on("response", async (res) => {
    if (res.request().resourceType() === "font") fontBytes += (await res.body().catch(() => Buffer.alloc(0))).length;
  });
  const html = await (await page.request.get("/")).text();
  await page.goto("/", { waitUntil: "networkidle" });
  // 추천 상품(14)과 모니터 존(4)만 싣고 전체 카탈로그(91)는 싣지 않는다.
  expect(fontBytes).toBeLessThan(700 * 1024);
  expect(new Set(html.match(/p-[a-z]+-0\d\d/g)).size).toBeLessThanOrEqual(18);
});

// 공유받은 견적은 한 번만 적용하고, 고르던 견적으로 되돌릴 수 있다.
test("공유받은 견적은 한 번만 적용하고, 고르던 견적으로 되돌릴 수 있다", async ({ page }) => {
  const cpuSlot = () => page.getByRole("listitem").filter({ hasText: "01 · CPU" });
  await page.goto("/build");
  await page.getByRole("button", { name: /고르기\s*:\s*CPU$/ }).click();
  await page.getByRole("dialog").getByRole("button", { name: /9600X/ }).click();

  await page.goto(`/build?b=${encodeURIComponent("cpu:p-cpu-001|svc-assembly")}`);
  await expect(page.getByText("공유받은 견적을 불러왔습니다")).toBeVisible();
  await expect(page).toHaveURL(/\/build$/);
  await expect(cpuSlot()).toContainText("9800X3D");

  // 바꾼 뒤 새로 고쳐도 공유 견적으로 다시 덮어쓰지 않는다
  await page.getByRole("button", { name: /빼기\s*:\s*CPU$/ }).click();
  await page.reload();
  await expect(cpuSlot()).toContainText("부품을 골라 주세요");

  await page.getByRole("button", { name: "이전 견적으로 되돌리기" }).click();
  await expect(cpuSlot()).toContainText("9600X");
});

// 비회원 주문 조회는 맞지 않는 조회가 많으면 잠시 막는다.
// 운영(Vercel)처럼 접속 IP를 붙인다. 같은 컴퓨터에서 온 요청은 IP 기준 제한을 건너뛴다.
test("비회원 주문 조회는 맞지 않는 조회가 많으면 잠시 막는다", async ({ page }) => {
  await page.context().setExtraHTTPHeaders({ "x-forwarded-for": `203.0.113.${Math.floor(Math.random() * 250) + 1}` });
  await page.goto("/orders");
  for (let i = 0; i < 10; i++) {
    await page.getByLabel("주문 번호").fill(`MFG-000000-00000${i}`);
    await page.getByLabel("받는 분 이름").fill("없는사람");
    await page.getByRole("button", { name: "조회하기" }).click();
    await expect(page.getByText("일치하는 주문이 없습니다.", { exact: false })).toBeVisible();
    await expect(page.getByRole("button", { name: "조회하기" })).toBeEnabled();
  }
  await page.getByRole("button", { name: "조회하기" }).click();
  await expect(page.getByText(/맞지 않는 조회가 많아 10분 동안 막았습니다/)).toBeVisible();
});

// 카탈로그 화면은 판매 정보만 받고 상품 설명·사양을 다시 받지 않는다.
test("카탈로그 화면은 판매 정보만 받고 상품 설명·사양을 다시 받지 않는다", async ({ request }) => {
  for (const path of ["/build", "/cart", "/gear/memory"]) {
    // 상품 설명은 브라우저 코드(원본 카탈로그)에만 있다. 화면 데이터(RSC)로 다시 보내지 않는다.
    const html = await (await request.get(path)).text();
    // 화면 데이터에는 판매 정보만 실린다(상품 원본 객체의 설명 키가 없다). 크기는 캐시 상태에 따라 달라 보지 않는다.
    expect(html, path).not.toContain("16GB 모듈 2개로 듀얼 채널을 구성하는 DDR5 메모리입니다.");
    expect(html, path).toContain('\\"sales\\":[');
    expect(html, path).not.toContain('\\"description\\":');
  }
});

// 공유 주소는 메신저 미리보기에 그 구성의 제목·이미지를 주고, 열면 견적·셋업 화면으로 넘어간다.
test("공유 주소는 메신저 미리보기에 그 구성의 제목·이미지를 주고, 열면 견적·셋업 화면으로 넘어간다", async ({ page, request }) => {
  const buildValue = encodeURIComponent("cpu:p-cpu-001,gpu:p-gpu-001|svc-assembly");
  const buildHtml = await (await request.get(`/share/build?b=${buildValue}`)).text();
  expect(buildHtml).toMatch(/<meta property="og:title" content="PC 견적 · 2\/8칸 · [\d,]+원">/);
  expect(buildHtml).toContain(`/api/og/build?b=${buildValue}`);
  const setupValue = encodeURIComponent("desk:p-desk-001,chair:p-chair-001");
  const setupHtml = await (await request.get(`/share/setup?s=${setupValue}`)).text();
  expect(setupHtml).toMatch(/<meta property="og:title" content="데스크 셋업 · 2\/9칸 · [\d,]+원">/);
  // 읽을 수 없는 값이면 빈 견적 화면으로
  expect(setupHtml).toContain(`/api/og/setup?s=${setupValue}`);
  expect((await request.get("/share/build?b=nothing", { maxRedirects: 0 })).status()).toBe(302);

  const image = await request.get(`/api/og/setup?s=${setupValue}`);
  expect(image.status()).toBe(200);
  expect(image.headers()["content-type"]).toContain("image/png");
  expect((await request.get("/api/og/setup?s=nothing")).status()).toBe(400);

  // 사람이 열면 견적 화면으로 넘어가 그 견적을 불러온다
  await page.goto(`/share/build?b=${buildValue}`);
  await expect(page).toHaveURL(/\/build$/);
  await expect(page.getByRole("listitem").filter({ hasText: "01 · CPU" })).toContainText("9800X3D");
});
