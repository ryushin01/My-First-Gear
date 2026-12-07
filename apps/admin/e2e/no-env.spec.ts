import { expect, test } from "@playwright/test";
// `.env`도 DB 연결 문자열도 없이 띄운 어드민(playwright.config.ts의 두 번째 서버)을 인터넷 없이 검사합니다.
// DB가 없으면 서버 안 임시 데모 DB(PGlite, 시드 데이터)를 쓰고, 데모 비밀번호로 바로 둘러볼 수 있어야 합니다.

// 시험마다 localhost 밖으로 나가는 요청을 끊는다.
test.beforeEach(async ({ context }) => {
  await context.route(
    (url) => url.hostname !== "localhost" && url.hostname !== "127.0.0.1",
    (route) => route.abort("internetdisconnected"),
  );
});

// DB 없이 띄워도 데모 DB 안내가 보이고, 둘러보기 버튼으로 들어가 시드 상품을 본다.
test("DB 없이 띄워도 데모 DB 안내가 보이고, 둘러보기 버튼으로 들어가 시드 상품을 본다", async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto("/products");
  await expect(page).toHaveURL(/\/login/);
  await expect(page.getByRole("complementary", { name: "데모 DB 안내" })).toContainText("처음 상태로 돌아갑니다");
  await page.getByRole("button", { name: "데모로 둘러보기" }).click();
  await expect(page).toHaveURL(/\/products$/);
  await expect(page.locator("table").first()).toBeVisible();
  await expect(page.getByText("서버에 연결할 수 없습니다")).toHaveCount(0);
  await expect(page.getByRole("complementary", { name: "데모 DB 안내" })).toBeVisible();
});
