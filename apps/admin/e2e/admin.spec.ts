// 어드민 E2E: 쇼핑몰과 함께 띄운 서버에서 로그인, 판매 정보·주문·상담·문의 처리, 쇼핑몰 반영, 접근성을 확인한다.
// 접근성 자동 검사 도구(axe)
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/** 쇼핑몰 주소 */
const SHOP = `http://localhost:${process.env.E2E_SHOP_PORT ?? 3210}`;

/** 어드민에 로그인한다: 틀린 비밀번호는 거절되고 맞는 비밀번호로 상품 화면에 들어간다. */
async function login(page: Page) {
  await page.goto("/products");
  await expect(page).toHaveURL(/\/login\?next=%2Fproducts/);
  await page.getByLabel("비밀번호").fill("틀린 비밀번호");
  await page.getByRole("button", { name: "로그인" }).click();
  await expect(page.getByRole("status").filter({ hasText: "맞지 않습니다" })).toBeVisible();
  await page.getByLabel("비밀번호").fill("demo-admin");
  await page.getByRole("button", { name: "로그인" }).click();
  await expect(page).toHaveURL(/\/products$/);
}

// 로그인하지 않으면 들어갈 수 없다.
test("로그인하지 않으면 들어갈 수 없다", async ({ page }) => {
  const response = await page.goto("/orders");
  expect(response?.url()).toContain("/login");
});

// 탭 아이콘과 로고는 로그인 없이 받고, 로그인하면 머리글 로고가 그려진다.
test("탭 아이콘과 로고는 로그인 없이 받고, 로그인하면 머리글 로고가 그려진다", async ({ page, request }) => {
  for (const path of ["/favicon.ico", "/icon.png", "/apple-icon.png", "/brand/logo.png"]) {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status(), path).toBe(200);
  }
  await login(page);
  const logo = page.getByRole("img", { name: "My First Gear" });
  await expect(logo).toBeVisible();
  await expect.poll(() => logo.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
});

// 가격과 노출을 바꾸면 쇼핑몰에 반영된다.
test("가격과 노출을 바꾸면 쇼핑몰에 반영된다", async ({ page }) => {
  await login(page);
  await page.getByRole("link", { name: "SSD" }).click();
  // SSD 분류에서 판매가를 바꾸고 정가를 비워 저장한다.
  await page.getByLabel("삼성전자 990 PRO 2TB 판매가").fill("199000");
  await page.getByLabel("삼성전자 990 PRO 2TB 정가").fill("");
  await page.getByRole("button", { name: /저장\s*:\s*삼성전자 990 PRO 2TB/ }).click();
  await expect(page.getByText("삼성전자 990 PRO 2TB을(를) 저장했습니다.")).toBeVisible();
  // 정가가 판매가보다 작으면 거절

  await page.getByLabel("WD BLACK SN850X 1TB 정가").fill("1000");
  await page.getByRole("button", { name: /저장\s*:\s*WD BLACK SN850X 1TB/ }).click();
  await expect(page.getByText(/정가는 판매가보다 커야 합니다/)).toBeVisible();
  // 실패해도 입력한 값은 그대로 남는다
  await expect(page.getByLabel("WD BLACK SN850X 1TB 정가")).toHaveValue("1000");

  // 쇼핑몰 상품 화면에 새 가격이 나타난다(캐시 갱신을 기다리며 다시 시도).
  const shop = await page.context().newPage();
  await expect(async () => {
    await shop.goto(`${SHOP}/product/samsung-990-pro-2tb`);
    await expect(shop.getByText("199,000원").first()).toBeVisible({ timeout: 1000 });
  }).toPass({ timeout: 15_000 });
});

// 쇼핑몰 주문을 어드민에서 처리한다.
test("쇼핑몰 주문을 어드민에서 처리한다", async ({ page }) => {
  // 쇼핑몰에서 상품을 담아 결제하고 주문 번호를 읽는다.
  const shop = await page.context().newPage();
  await shop.goto(`${SHOP}/product/samsung-ddr5-5600-32gb-kit`);
  await shop.getByRole("button", { name: "장바구니 담기" }).click();
  await shop.goto(`${SHOP}/checkout`);
  await shop.getByLabel("받는 분").fill("박데모");
  await shop.getByLabel("휴대폰 번호").fill("010-2222-3333");
  await shop.getByLabel("배송 주소").fill("부산시 가상구 데모길 2");
  await shop.getByRole("button", { name: /결제하기/ }).click();
  const orderId = (await shop.locator("dt:visible:has-text('[Order no.]') + dd").textContent())!.trim();

  // 어드민에서 그 주문을 찾아 상세로 들어가 상태를 "배송 중"으로 바꾼다.
  await login(page);
  await page.goto("/");
  await expect(page.getByRole("link", { name: orderId })).toBeVisible();
  await page.getByRole("link", { name: orderId }).click();
  await expect(page.getByRole("heading", { name: `주문 ${orderId}` })).toBeVisible();
  await expect(page.getByRole("heading", { name: "상태 이력" })).toBeVisible();
  await page.getByLabel(`${orderId} 상태`).selectOption("shipped");
  await page.getByRole("button", { name: new RegExp(`변경\\s*:\\s*${orderId}`) }).click();
  await expect(page.getByText(`${orderId} 상태를 바꿨습니다.`)).toBeVisible();

  // 쇼핑몰의 주문 조회에서도 "배송 중"으로 보인다.
  await shop.goto(`${SHOP}/orders`);
  await shop.getByLabel("주문 번호").fill(orderId);
  await shop.getByLabel("받는 분 이름").fill("박데모");
  await shop.getByRole("button", { name: "조회하기" }).click();
  await expect(shop.getByText("배송 중").first()).toBeVisible();
  // 어드민이 취소하면 재고를 돌려놓고, 취소한 주문은 다시 바꿀 수 없다.

  await page.getByLabel(`${orderId} 상태`).selectOption("cancelled");
  await page.getByRole("button", { name: new RegExp(`변경\\s*:\\s*${orderId}`) }).click();
  await expect(page.getByText(`${orderId}을(를) 취소하고 재고를 돌려놓았습니다.`)).toBeVisible();
  await expect(page.getByText("취소한 주문이라 바꿀 수 없습니다.")).toBeVisible();
  await expect(page.getByLabel(`${orderId} 상태`)).toHaveCount(0);
});

// 상담 신청이 어드민에 쌓인다.
test("상담 신청이 어드민에 쌓인다", async ({ page }) => {
  const name = `최상담${Date.now() % 100000}`;
  // 쇼핑몰에서 상담을 신청하면
  const shop = await page.context().newPage();
  await shop.goto(`${SHOP}/consult?product=genesis-g80`);
  await shop.getByLabel("이름").fill(name);
  await shop.getByLabel("휴대폰 번호").fill("010-4444-5555");
  await shop.getByRole("button", { name: "상담 신청" }).click();
  await expect(shop.getByText("상담 신청을 받았습니다.")).toBeVisible();

  // 어드민 상담 화면에 상품과 함께 쌓이고 상태를 바꿀 수 있다.
  await login(page);
  await page.goto("/consults");
  const row = page.getByRole("row", { name: new RegExp(name) });
  await expect(row).toContainText("제네시스 G80");
  await page.getByLabel(`${name} 상담 상태`).selectOption("contacted");
  await page.getByRole("button", { name: new RegExp(`변경\\s*:\\s*${name}`) }).click();
  await expect(page.getByText("상태를 바꿨습니다.")).toBeVisible();
});

// 문의에 답하면 회원 마이페이지와 상품 Q&A에 보인다.
test("문의에 답하면 회원 마이페이지와 상품 Q&A에 보인다", async ({ page }) => {
  const title = `A/S 접수 방법 ${Date.now() % 100000}`;
  const reply = `사진과 함께 다시 남겨 주세요 ${Date.now() % 100000}`;
  // 쇼핑몰에서 데모 회원으로 로그인해 문의를 접수한다.
  const shop = await page.context().newPage();
  await shop.goto(`${SHOP}/login`);
  await shop.getByRole("textbox", { name: "이메일", exact: true }).fill("demo@myfirstgear.dev");
  await shop.getByLabel(/^비밀번호/).fill("demo1234");
  await shop.getByRole("button", { name: "로그인" }).click();
  await expect(shop.getByRole("heading", { name: "김기어님의 채널" })).toBeVisible();
  await shop.getByLabel(/문의 유형/).selectOption("as");
  await shop.getByLabel("제목").fill(title);
  await shop.getByLabel("문의 내용").fill("팬 소음이 있어요. 어떻게 접수하나요?");
  await shop.getByRole("button", { name: "문의 접수" }).click();
  await expect(shop.getByText("문의를 접수했습니다.")).toBeVisible();

  // 어드민에서 그 문의에 답한다.
  await login(page);
  await page.goto("/inquiries");
  await page.getByLabel(`“${title}” 답변`).fill(reply);
  await page.getByLabel(`“${title}” 답변`).locator("xpath=ancestor::form").getByRole("button").click();
  await expect(page.getByText("답변을 등록했습니다.").first()).toBeVisible();
  // 시드 질문(RTX 5070 Ti 파워)에 답변

  const seedAnswer = page.getByLabel("이데모님 질문 답변");
  await seedAnswer.fill("750W GOLD 등급이면 충분합니다.");
  // 두 번째 실행에서는 "답변 고치기"
  await seedAnswer.locator("xpath=ancestor::form").getByRole("button").click();
  await expect(page.getByText(/쇼핑몰 상품 페이지에 반영됩니다/)).toBeVisible();

  // 같은 주소라 다시 불러와 답변을 확인한다
  await shop.reload();
  await expect(shop.getByText(reply).filter({ visible: true }).first()).toBeVisible();
  // 상품 Q&A에도 답변이 보인다(캐시 갱신을 기다리며 다시 시도).
  await expect(async () => {
    await shop.goto(`${SHOP}/product/geforce-rtx-5070-ti-16gb`);
    await expect(shop.getByText("750W GOLD 등급이면 충분합니다.")).toBeVisible({ timeout: 1000 });
  }).toPass({ timeout: 15_000 });

  // 회원 화면에 데모 회원이 보인다.
  await page.goto("/members");
  await expect(page.getByRole("rowheader", { name: "김기어" })).toBeVisible();
});

// 어드민 화면마다 가로 넘침과 접근성 위반이 없다.
for (const path of ["/", "/products", "/orders", "/consults", "/inquiries", "/members"]) {
  test(`${path}: 가로 넘침과 axe 위반이 없다`, async ({ page }) => {
    await login(page);
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    // 사용자 지시로 레퍼런스 색을 그대로 써서 글자 대비(color-contrast) 규칙만 뺀다. 키보드·이름·역할 규칙은 그대로 검사한다.
    expect(overflow).toBeLessThanOrEqual(0);
    const { violations } = await new AxeBuilder({ page }).disableRules(["color-contrast"]).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
  });
}

// 재입고 알림을 신청한 상품이 다시 들어오면 회원 머리글에 알리고, 마이페이지에서 바로 담는다.
test("재입고 알림을 신청한 상품이 다시 들어오면 회원 머리글에 알리고, 마이페이지에서 바로 담는다", async ({ page }) => {
  const shop = await page.context().newPage();
  // 쇼핑몰에서 가입하고 품절 상품의 재입고 알림을 신청한다.
  await shop.goto(`${SHOP}/signup?next=/my`);
  await shop.getByRole("textbox", { name: "이름", exact: true }).fill("재입고회원");
  await shop.getByRole("textbox", { name: "이메일", exact: true }).fill(`restock-${Date.now()}@example.com`);
  await shop.getByLabel(/^비밀번호/).fill("password1");
  await shop.getByLabel(/개인정보/).check();
  await shop.getByRole("button", { name: "가입하기" }).click();
  await expect(shop.getByRole("heading", { name: "재입고회원님의 채널" })).toBeVisible();
  await shop.goto(`${SHOP}/product/nintendo-switch-2`);
  await shop.getByRole("button", { name: "재입고 알림 신청" }).click();
  await expect(shop.getByRole("button", { name: "재입고 알림 신청" })).toHaveAttribute("aria-pressed", "true");
  // 어드민이 재고를 채운다

  await login(page);
  await page.goto("/products?category=console");
  await page.getByLabel("닌텐도 스위치 2 재고").fill("5");
  await page.getByRole("button", { name: /저장\s*:\s*닌텐도 스위치 2/ }).click();
  await expect(page.getByText("닌텐도 스위치 2을(를) 저장했습니다.")).toBeVisible();
  // 회원이 쇼핑몰을 다시 열면 머리글에 알리고, 누르면 재입고 목록으로 간다

  const notice = shop.getByRole("navigation", { name: "주요 메뉴" }).getByRole("link", { name: /입고 1/ });
  await expect(async () => {
    await shop.goto(`${SHOP}/`);
    await expect(notice).toBeVisible({ timeout: 2000 });
  }).toPass({ timeout: 20_000 });
  await notice.click();
  await shop.getByRole("button", { name: /장바구니 담기\s*:\s*닌텐도 스위치 2/ }).click();
  await expect(shop.getByText("닌텐도 스위치 2을(를) 장바구니에 담고 재입고 알림을 마쳤습니다.")).toBeVisible();
  await expect(shop.getByRole("link", { name: /입고 \d/ })).toHaveCount(0);
  await expect(shop.getByRole("link", { name: /장바구니/ }).first()).toContainText("[1]");
});

// 세로 메뉴는 지금 화면을 알리고, 좁은 화면의 메뉴 서랍은 키보드로 열고 닫으면 초점이 돌아온다.
test("세로 메뉴는 지금 화면을 알리고, 좁은 화면의 메뉴 서랍은 키보드로 열고 닫으면 초점이 돌아온다", async ({ page }) => {
  // 넓은 화면에서 세로 메뉴가 현재 화면을 aria-current로 알린다.
  await page.setViewportSize({ width: 1280, height: 800 });
  await login(page);
  const sideNav = page.getByRole("navigation", { name: "어드민 메뉴" });
  await expect(sideNav.getByRole("link", { name: "상품 판매 정보" })).toHaveAttribute("aria-current", "page");

  // 좁은 화면에서 메뉴 버튼을 키보드로 열고 Esc로 닫으면 초점이 버튼으로 돌아온다.
  await page.setViewportSize({ width: 375, height: 812 });
  const toggle = page.getByRole("button", { name: "Menu" });
  await toggle.focus();
  await page.keyboard.press("Enter");
  const drawer = page.getByRole("dialog", { name: "Menu" });
  await expect(drawer).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();
  await expect(toggle).toBeFocused();

  // 메뉴 항목을 누르면 이동하고 서랍이 닫힌다.
  await toggle.click();
  await drawer.getByRole("link", { name: "회원" }).click();
  await expect(page).toHaveURL(/\/members$/);
  await expect(drawer).toBeHidden();
  // 세로 메뉴 오른쪽의 원을 누르면 다음 섹션(본문 내용)으로 간다

  await page.getByRole("button", { name: /CLICK HERE/ }).click();
  await expect(page.locator(".sk-content")).toBeFocused();
});

// 좁은 화면에서는 아래로 스크롤해도 머리글이 화면 위에 붙어 있다.
test("좁은 화면에서는 아래로 스크롤해도 머리글이 화면 위에 붙어 있다", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await login(page);
  const header = page.locator("header.sk-side");
  await expect(header).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 800));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(300);
  const box = await header.boundingBox();
  expect(box?.y).toBe(0);
});

// 두 앱 모두 보안 헤더를 붙이고 프레임워크를 드러내지 않는다.
test("두 앱 모두 보안 헤더를 붙이고 프레임워크를 드러내지 않는다", async ({ request }) => {
  for (const url of [`${SHOP}/`, `${SHOP}/checkout`, "/login"]) {
    const headers = (await request.get(url, { maxRedirects: 0 })).headers();
    expect(headers["content-security-policy"], url).toContain("frame-ancestors 'none'");
    expect(headers["x-frame-options"], url).toBe("DENY");
    expect(headers["x-content-type-options"], url).toBe("nosniff");
    expect(headers["referrer-policy"], url).toBe("strict-origin-when-cross-origin");
    expect(headers["x-powered-by"], url).toBeUndefined();
  }
});
// DB를 초기화하므로 이 파일의 마지막에 둔다 (workers 1, 순서대로 실행).

// 데모 초기화 크론은 비밀 값이 맞을 때만 주문·상담을 지운다.
test("데모 초기화 크론은 비밀 값이 맞을 때만 주문·상담을 지운다", async ({ page, request }) => {
  // 비밀값 없이 부르면 401이고
  const denied = await request.get(`${SHOP}/api/cron/reset-demo`);
  expect(denied.status()).toBe(401);

  // 맞는 비밀값이면 200이며
  const ok = await request.get(`${SHOP}/api/cron/reset-demo`, { headers: { authorization: "Bearer e2e-cron-secret" } });
  expect(ok.status()).toBe(200);

  // 어드민에서 주문이 비고
  await login(page);
  await page.goto("/orders");
  await expect(page.getByText("해당하는 주문이 없습니다.")).toBeVisible();
  // 회원은 시드 3명만 남는다.
  await page.goto("/members");
  await expect(page.getByRole("rowheader")).toHaveCount(3);
});
