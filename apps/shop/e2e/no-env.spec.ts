import { expect, test } from "@playwright/test";

// `.env`도 DB 연결 문자열도 없이 띄운 쇼핑몰(playwright.config.ts의 두 번째 서버)을 인터넷 없이 검사합니다.
// DB가 없으면 서버 안 임시 데모 DB(PGlite, 시드 데이터)를 쓰므로 회원·주문 기능이 그대로 되고, 화면에 데모 DB 안내가 보여야 합니다.
test.beforeEach(async ({ context }) => {
  // 시험마다 localhost 밖으로 나가는 요청을 끊는다.
  await context.route(
    (url) => url.hostname !== "localhost" && url.hostname !== "127.0.0.1",
    (route) => route.abort("internetdisconnected"),
  );
});

// DB 없이 띄워도 데모 DB 안내가 보이고, 데모 회원으로 둘러보기가 된다.
test("DB 없이 띄워도 데모 DB 안내가 보이고, 데모 회원으로 둘러보기가 된다", async ({ page }) => {
  await page.goto("/login?next=/my");
  await expect(page.getByRole("complementary", { name: "데모 DB 안내" })).toContainText("처음 상태로 돌아갑니다");
  await page.getByRole("button", { name: "데모 회원으로 둘러보기" }).click();
  await expect(page.getByRole("heading", { name: "김기어님의 채널" })).toBeVisible();
});

// DB 없이 띄워도 장바구니에 담아 모의 결제하고 주문을 조회한다.
test("DB 없이 띄워도 장바구니에 담아 모의 결제하고 주문을 조회한다", async ({ page }) => {
  await page.goto("/product/samsung-990-pro-2tb");
  await page.getByRole("button", { name: "장바구니 담기" }).click();
  await expect(page.getByRole("status").filter({ hasText: "담았습니다" })).toBeVisible();
  await page.goto("/checkout");
  await page.getByLabel("받는 분").fill("김기어");
  await page.getByLabel("휴대폰 번호").fill("010-1234-5678");
  await page.getByLabel("배송 주소").fill("서울시 가상구 데모로 1");
  await page.getByRole("button", { name: /결제하기/ }).click();
  await expect(page.getByText("주문이 접수되었습니다.")).toBeVisible();
  await expect(page.getByText("서버에 연결할 수 없습니다")).toHaveCount(0);
  // 주문 접수 화면에서 주문 번호를 읽어
  const orderId = (await page.locator("dt:visible:has-text('[Order no.]') + dd").textContent())!.trim();

  // 비회원 주문 조회로 찾는다.
  await page.goto("/orders");
  await page.getByLabel("주문 번호").fill(orderId);
  await page.getByLabel("받는 분 이름").fill("김기어");
  await page.getByRole("button", { name: "조회하기" }).click();
  await expect(page.getByText("결제 완료").first()).toBeVisible();
});
