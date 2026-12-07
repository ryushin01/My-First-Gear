import { expect, test } from "@playwright/test";

// 정적 데모 빌드: 서버 없이 브라우저 DB(PGlite)로 회원·주문·후기가 동작하는지 본다. 처음 DB를 만드는 데 몇 초 걸린다.
test.describe.configure({ timeout: 90_000 });

// 데모 안내와 정적 피드·보안 헤더가 있다.
test("데모 안내와 정적 피드·보안 헤더가 있다", async ({ page, request }) => {
  const response = await page.goto("/");
  // 프레임 금지 헤더가 있고 "브라우저 데모" 안내가 보인다.
  expect(response?.headers()["x-frame-options"]).toBe("DENY");
  await expect(page.getByRole("complementary", { name: "데모 안내" })).toContainText("브라우저 데모");
  // V가 가져가는 상품 목록(/feed/gear.json)이 정적 파일로 나온다.
  const feed = await request.get("/feed/gear.json");
  expect(feed.status()).toBe(200);
  expect(feed.headers()["content-type"]).toContain("application/json");
  expect((await feed.json()).source).toBe("my-first-gear");
});

// 데모 회원으로 들어가 후기를 쓰고, 주문하고, 마이페이지에서 확인한다.
test("데모 회원으로 들어가 후기를 쓰고, 주문하고, 마이페이지에서 확인한다", async ({ page }) => {
  await page.goto("/my");
  // 로그인하지 않으면 로그인 화면으로 간다.
  await expect(page).toHaveURL(/\/login\?next=(%2F|\/)my/, { timeout: 30_000 });
  // "데모 회원으로 둘러보기"로 들어간다.
  await page.getByRole("button", { name: "데모 회원으로 둘러보기" }).click();
  // 브라우저 데모의 시작 주문(데모 회원 두 건)이 보인다.
  await expect(page.getByRole("heading", { name: "김기어님의 채널" })).toBeVisible({ timeout: 30_000 });
  await expect(page.locator("#my-orders tbody tr")).toHaveCount(2);

  // 상품 상세에서 별점과 후기를 남기면 바로 보인다.
  await page.goto("/product/wd-black-sn850x-1tb");
  await page.getByRole("radio", { name: "4점" }).check();
  await page.getByLabel("후기 내용").fill("부팅이 빨라졌어요. 만족합니다.");
  await page.getByRole("button", { name: "후기 등록" }).click();
  await expect(page.getByText("후기를 등록했습니다.")).toBeVisible();
  await expect(page.getByText("부팅이 빨라졌어요. 만족합니다.").first()).toBeVisible();

  // 장바구니에 담고 결제 화면에서 구매자 정보를 넣어 결제한다.
  await page.getByRole("button", { name: "장바구니 담기" }).click();
  await expect(page.getByRole("status").filter({ hasText: "담았습니다" })).toBeVisible();
  await page.goto("/checkout");
  await page.getByLabel("받는 분").fill("김기어");
  await page.getByLabel("휴대폰 번호").fill("010-1234-5678");
  await page.getByLabel("배송 주소").fill("서울시 가상구 데모로 1");
  await page.getByRole("button", { name: /결제하기/ }).click();
  // 주문 접수 화면의 주문 번호가 형식(MFG-날짜-번호)에 맞는다.
  await expect(page.getByText("주문이 접수되었습니다.")).toBeVisible();
  const orderId = (await page.locator("dt:has-text('[Order no.]') + dd").first().textContent())?.trim() ?? "";
  expect(orderId).toMatch(/^MFG-\d{6}-\d{6}$/);

  // 비회원 주문 조회로 같은 주문을 찾는다.
  await page.goto("/orders");
  await page.getByLabel("주문 번호").fill(orderId);
  await page.getByLabel("받는 분 이름").fill("김기어");
  await page.getByRole("button", { name: "조회하기" }).click();
  await expect(page.getByText("결제 완료").first()).toBeVisible();

  // 다시 열어도(새로 고침) 브라우저 DB에 남는다.
  await page.goto("/my");
  await expect(page.getByRole("rowheader", { name: orderId })).toBeVisible({ timeout: 30_000 });
  // 로그아웃하면 로그인 링크가 다시 보인다.
  await page.getByRole("button", { name: "로그아웃" }).click();
  await expect(page.getByRole("link", { name: "로그인" })).toBeVisible();
});

// 공유 주소는 서버 없이 바로 견적 화면으로 간다.
test("공유 주소는 서버 없이 바로 견적 화면으로 간다", async ({ page }) => {
  await page.goto("/share/build?b=x");
  await expect(page).toHaveURL(/\/build(\?|$)/);
});
