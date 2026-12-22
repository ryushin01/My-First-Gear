// 인터넷 없이 쇼핑몰·어드민이 뜨는지 보는 E2E
// 접근성 자동 검사 도구(axe)
import AxeBuilder from "@axe-core/playwright";
// Playwright 시험 도구
import { expect, test, type Page } from "@playwright/test";

/**
 * 인터넷 없이(localhost 밖 요청을 모두 막고) 로컬 DB(PGlite)로 띄운 쇼핑몰·어드민이 내용과 함께 뜨는지 봅니다.
 * 상품 그림(SVG)·글꼴·카탈로그는 저장소 안에 있고, 주문·회원·상담은 로컬 DB의 시드 데이터를 씁니다.
 */
/** 쇼핑몰 주소 */
const SHOP = `http://localhost:${process.env.E2E_SHOP_PORT ?? 3210}`;

// 시험마다 localhost 밖으로 나가는 요청을 모두 끊는다.
test.beforeEach(async ({ context }) => {
  await context.route(
    (url) => url.hostname !== "localhost" && url.hostname !== "127.0.0.1",
    (route) => route.abort("internetdisconnected"),
  );
});

/** 페이지 오류와 사이트 안 요청 실패를 모아 두는 도우미 */
function watch(page: Page) {
  const errors: string[] = [];
  const failed: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  // 요청이 실패했을 때
  // 화면이 미리 받기를 그만둔 요청(ERR_ABORTED)은 실패로 보지 않습니다.
  page.on("requestfailed", (req) => {
    if (new URL(req.url()).hostname === "localhost" && req.failure()?.errorText !== "net::ERR_ABORTED") failed.push(req.url());
  });
  return { errors, failed };
}

/** 어드민은 사용자 지시로 레퍼런스 색을 그대로 써서 글자 대비(color-contrast) 규칙만 뺀다. 쇼핑몰은 모든 규칙을 검사한다. */
async function expectAccessible(page: Page, { admin = false } = {}) {
  // CRT 겹침 층은 검사에서 뺀다.
  const builder = new AxeBuilder({ page }).exclude(".crt-overlay");
  if (admin) builder.disableRules(["color-contrast"]);
  const { violations } = await builder.analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
}

/** 시험할 쇼핑몰 화면과 있어야 할 글자 */
const shopPages = [
  { path: "/", text: /My First Gear|기어/ },
  { path: "/gear/gpu", text: /원/ },
  { path: "/product/samsung-990-pro-2tb", text: /990 PRO/ },
  { path: "/build", text: /견적/ },
  { path: "/search", text: /검색/ },
];

// 화면마다 인터넷 없이도 제목·내용이 보이고 접근성 위반, 실패한 요청, 런타임 오류가 없는지 본다.
for (const { path, text } of shopPages) {
  test(`쇼핑몰 ${path}: 인터넷 없이도 내용이 보이고 axe 위반이 없다`, async ({ page }) => {
    const { errors, failed } = watch(page);
    await page.goto(`${SHOP}${path}`);
    await expect(page.locator("h1").first()).toBeVisible();
    await expect(page.locator("main")).toContainText(text);
    await expectAccessible(page);
    expect(failed, "사이트 안 요청 실패").toEqual([]);
    expect(errors, "런타임 오류").toEqual([]);
  });
}

// 상품을 담고 결제 화면까지 가도 서버 연결 오류가 보이지 않는다.
test("쇼핑몰: 인터넷 없이도 로컬 DB로 주문까지 된다", async ({ page }) => {
  await page.goto(`${SHOP}/product/samsung-ddr5-5600-32gb-kit`);
  await page.getByRole("button", { name: "장바구니 담기" }).click();
  await page.goto(`${SHOP}/checkout`);
  await expect(page.getByLabel("받는 분")).toBeVisible();
  await expect(page.getByText("서버에 연결할 수 없습니다")).toHaveCount(0);
});

// 어드민 로그인 화면은 데모 비밀번호 안내가 보이고 접근성 위반이 없다.
test("어드민 로그인: 인터넷 없이도 데모 비밀번호 안내가 보이고 axe 위반이 없다", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByLabel("비밀번호")).toBeVisible();
  await expectAccessible(page, { admin: true });
});

// 새 로컬 DB에는 주문이 없어 주문 화면은 빈 안내를 보여 줍니다(표는 상품·회원 화면에서 봅니다).
for (const path of ["/products", "/orders", "/members"]) {
  // 어드민 화면마다: 로그인 화면으로 갔다가 데모 비밀번호로 들어가 로컬 DB 내용을 본다.
  // 상품 표가 길어 axe 검사가 오래 걸립니다.
  test(`어드민 ${path}: 인터넷 없이도 데모 비밀번호로 들어가 로컬 DB 내용을 본다`, async ({ page }) => {
    test.setTimeout(120_000);
    const { errors, failed } = watch(page);
    await page.goto(path);
    await expect(page).toHaveURL(/\/login/);
    await page.getByLabel("비밀번호").fill("demo-admin");
    await page.getByRole("button", { name: "로그인" }).click();
    await expect(page).toHaveURL(new RegExp(`${path}$`));
    await expect(page.locator("h1").first()).toBeVisible();
    await expect(page.locator("main")).not.toBeEmpty();
    if (path !== "/orders") await expect(page.locator("table").first()).toBeVisible();
    await expect(page.getByText("서버에 연결할 수 없습니다")).toHaveCount(0);
    await expectAccessible(page, { admin: true });
    expect(failed, "사이트 안 요청 실패").toEqual([]);
    expect(errors, "런타임 오류").toEqual([]);
  });
}
