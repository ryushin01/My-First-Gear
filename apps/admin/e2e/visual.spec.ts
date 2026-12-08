// 어드민 시각 회귀 E2E
// 접근성 자동 검사 도구(axe)
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// 시각 회귀: 어드민 주요 화면과 대화상자(휴대폰 메뉴)를 데스크톱·휴대폰에서 찍어 기준 이미지와 비교합니다.
// 기준 이미지는 CI(ubuntu)에서 만들어 커밋합니다. 글꼴 렌더링이 OS마다 달라 다른 OS에서는 건너뜁니다.
// 어드민은 사용자 지시로 레퍼런스 색을 그대로 써서 axe의 글자 대비(color-contrast) 규칙만 뺍니다(offline.spec.ts와 같음).
// 리눅스가 아니면 건너뛴다.
test.skip(process.platform !== "linux", "기준 이미지는 CI(리눅스)에서 만든 것만 씁니다");

// 시험마다 움직임 줄이기를 켜서 화면 흔들림을 막는다.
test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
});

/** 제목이 보이고 글꼴이 준비되면 기준 이미지와 비교한다(애니메이션·커서 끔, 시각은 가리고, 1%까지 차이 허용). */
async function snap(page: Page, name: string) {
  await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await expect(page).toHaveScreenshot(`${name}.png`, {
    animations: "disabled",
    caret: "hide",
    mask: [page.locator("time")],
    maxDiffPixelRatio: 0.01,
  });
}

/** 어드민에 로그인한다. */
async function login(page: Page) {
  await page.goto("/login");
  await page.getByLabel("비밀번호").fill("demo-admin");
  await page.getByRole("button", { name: "로그인" }).click();
  await expect(page).toHaveURL(/\/$/);
}

// 로그인 화면
test("로그인 화면이 기준 이미지와 같다", async ({ page }) => {
  await page.goto("/login");
  await snap(page, "login");
});

// 상품 판매 정보 화면(모니터 분류)
test("상품 판매 정보 화면이 기준 이미지와 같다", async ({ page }) => {
  await login(page);
  await page.goto("/products?category=monitor");
  await snap(page, "products");
});

// 휴대폰 메뉴 대화상자: 좁은 화면에서만 확인한다.
test("휴대폰 메뉴 대화상자: 기준 이미지와 같고 axe 위반이 없다", async ({ page, isMobile }) => {
  test.skip(!isMobile, "좁은 화면에서만 메뉴 버튼이 보인다");
  await login(page);
  // 메뉴 버튼을 눌러 대화 상자를 열고
  await page.getByRole("button", { name: "Menu" }).click();
  const drawer = page.getByRole("dialog", { name: "Menu" });
  await expect(drawer).toBeVisible();
  // 대화 상자 안에 접근성 위반이 없는지 본 뒤
  const { violations } = await new AxeBuilder({ page }).include("dialog[open]").disableRules(["color-contrast"]).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
  // 기준 이미지와 비교한다.
  await snap(page, "menu-dialog");
});
