// 쇼핑몰 시각 회귀 E2E
// 접근성 자동 검사 도구(axe)
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// 시각 회귀: 주요 화면과 대화상자를 데스크톱·휴대폰에서 찍어 기준 이미지(visual.spec.ts-snapshots/*-linux.png)와 비교합니다.
// 기준 이미지는 CI(ubuntu)에서 만들어 커밋합니다. 글꼴 렌더링이 OS마다 달라 다른 OS에서는 건너뜁니다.
// 바꾼 화면이 의도한 것이면 CI 실패 결과물(reports)의 새 이미지를 받아 기준 이미지를 바꿉니다(docs/development.md).
// 레퍼런스 사이트·다른 서비스의 화면은 찍지 않습니다.
// 리눅스가 아니면 건너뛴다.
test.skip(process.platform !== "linux", "기준 이미지는 CI(리눅스)에서 만든 것만 씁니다");

// 시험마다 노이즈·깜빡임·타임코드 같은 움직이는 효과를 끈다(하단 "효과" 토글과 같은 저장값).
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => window.localStorage.setItem("mfg:fx", "off"));
  // 움직임 줄이기도 켠다.
  await page.emulateMedia({ reducedMotion: "reduce" });
});

/** 제목이 보이고 글꼴이 준비될 때까지 기다린다. */
async function settle(page: Page) {
  await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
}

/** 화면 한 장(첫 화면 크기). 시계처럼 시각에 따라 바뀌는 곳은 가린다. */
async function snap(page: Page, name: string) {
  // 기준 이미지와 비교한다(애니메이션·커서 끔, 1%까지 차이 허용).
  await expect(page).toHaveScreenshot(`${name}.png`, {
    animations: "disabled",
    caret: "hide",
    mask: [page.locator("time")],
    maxDiffPixelRatio: 0.01,
  });
}

/** 찍을 화면: 홈, 분류, 상품, 견적, 빈 장바구니, 로그인 */
const screens = [
  { name: "home", path: "/" },
  { name: "category", path: "/gear/chair" },
  { name: "product", path: "/product/herman-miller-aeron" },
  { name: "build", path: "/build" },
  { name: "cart-empty", path: "/cart" },
  { name: "login", path: "/login" },
];

for (const { name, path } of screens) {
  test(`화면 ${name}(${path})이 기준 이미지와 같다`, async ({ page }) => {
    await page.goto(path);
    await settle(page);
    await snap(page, name);
  });
}

// PC 견적의 부품 고르기 대화상자: 기준 이미지와 같고 axe 위반이 없다.
test("PC 견적의 부품 고르기 대화상자: 기준 이미지와 같고 axe 위반이 없다", async ({ page }) => {
  await page.goto("/build");
  await settle(page);
  // CPU 고르기를 눌러 대화 상자를 열고
  await page.getByRole("button", { name: /고르기\s*:\s*CPU$/ }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  // 대화 상자 안 접근성 위반이 없는지 본 뒤
  const { violations } = await new AxeBuilder({ page }).include("dialog[open]").analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
  // 기준 이미지와 비교한다.
  await snap(page, "build-picker-dialog");
});
