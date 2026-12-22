import { expect, test } from "@playwright/test";

// 정적 데모 빌드: 서버 없이 브라우저 DB(PGlite)로 로그인·주문 처리·판매 정보 변경이 동작하는지 본다. 처음 DB를 만드는 데 몇 초 걸린다.
test.describe.configure({ timeout: 90_000 });

// 로그인하지 않으면 로그인 화면으로 보내고, noindex 헤더가 붙는다.
test("로그인하지 않으면 로그인 화면으로 보내고, noindex 헤더가 붙는다", async ({ page }) => {
  const response = await page.goto("/orders");
  expect(response?.headers()["x-robots-tag"]).toBe("noindex, nofollow");
  await expect(page).toHaveURL(/\/login\?next=%2Forders/, { timeout: 30_000 });
  await expect(page.getByRole("complementary", { name: "데모 안내" })).toContainText("브라우저 데모");
});

// 로그인해 시작 주문을 처리하고, 판매 정보를 바꾸고, 로그아웃한다.
test("로그인해 시작 주문을 처리하고, 판매 정보를 바꾸고, 로그아웃한다", async ({ page }) => {
  await page.goto("/login?next=%2Forders");
  // 틀린 비밀번호는 안내가 나오고, 맞는 비밀번호로 들어간다.
  await page.getByLabel("비밀번호").fill("틀린 비밀번호");
  await page.getByRole("button", { name: "로그인" }).click();
  await expect(page.getByRole("status").filter({ hasText: "맞지 않습니다" })).toBeVisible({ timeout: 30_000 });
  await page.getByLabel("비밀번호").fill("demo-admin");
  await page.getByRole("button", { name: "로그인" }).click();
  await expect(page).toHaveURL(/\/orders$/);

  // 브라우저 데모의 시작 주문 세 건 중 결제 완료 주문을 상세 화면(정적 빈 자리 화면으로 돌린 주소)에서 처리한다.
  await expect(page.locator("tbody tr")).toHaveCount(3, { timeout: 30_000 });
  await page.getByRole("link", { name: "결제 완료" }).click();
  await expect(page).toHaveURL(/status=paid/);
  await expect(page.locator("tbody tr")).toHaveCount(1);
  const paid = page.locator("tbody tr").first().getByRole("link").first();
  const orderId = (await paid.textContent())?.trim() ?? "";
  await paid.click();
  await expect(page).toHaveURL(new RegExp(`/orders/${orderId}$`));
  await expect(page.getByRole("heading", { name: `주문 ${orderId}` })).toBeVisible({ timeout: 30_000 });
  // 상태를 "상품 준비 중"으로 바꾸고 새로 고쳐도 유지된다(브라우저 DB에 저장됨).
  await page.getByLabel(`${orderId} 상태`).selectOption("preparing");
  await page.getByRole("button", { name: new RegExp(`변경\\s*:\\s*${orderId}`) }).click();
  await expect(page.getByText("상품 준비 중").first()).toBeVisible();
  await page.reload();
  await expect(page.getByLabel(`${orderId} 상태`)).toHaveValue("preparing", { timeout: 30_000 });

  // 상품 판매가를 바꾸고 정가를 비워 저장하면 새로 고쳐도 유지된다.
  await page.goto("/products?category=ssd");
  await page.getByLabel("삼성전자 990 PRO 2TB 판매가").fill("199000");
  await page.getByLabel("삼성전자 990 PRO 2TB 정가").fill("");
  await page.getByRole("button", { name: /저장\s*:\s*삼성전자 990 PRO 2TB/ }).click();
  // 저장은 브라우저 DB(PGlite)에 쓰고 캐시를 비우므로 느린 CI에서는 5초를 넘길 수 있어, 다른 DB 대기처럼 30초까지 기다린다.
  await expect(page.getByText("삼성전자 990 PRO 2TB을(를) 저장했습니다.")).toBeVisible({ timeout: 30_000 });
  await page.reload();
  await expect(page.getByLabel("삼성전자 990 PRO 2TB 판매가")).toHaveValue("199000", { timeout: 30_000 });

  // 대시보드·회원·상담·문의 화면이 열린다.
  for (const [path, name] of [
    ["/", "대시보드"],
    ["/members", "회원"],
    ["/consults", "구매 상담"],
    ["/inquiries", "문의"],
  ]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { name, level: 1 })).toBeVisible({ timeout: 30_000 });
  }

  // 로그아웃하면 로그인 화면으로 간다.
  await page.getByRole("button", { name: "로그아웃" }).click();
  await expect(page).toHaveURL(/\/login/);
});
