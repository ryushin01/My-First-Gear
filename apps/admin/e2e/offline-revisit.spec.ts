import { expect, test, type Page } from "@playwright/test";

/**
 * 재방문 오프라인: 한 번 본 어드민 화면은 인터넷이 끊겨도 다시 열리고, 끊김 안내(role="status")를 보여 줍니다.
 * 서비스 워커가 화면을 맡을 때까지 기다린다.
 */
async function waitForServiceWorker(page: Page) {
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (navigator.serviceWorker.controller) return;
    await new Promise((resolve) => navigator.serviceWorker.addEventListener("controllerchange", resolve, { once: true }));
  });
}

// 한 번 본 화면을 인터넷을 끊고 새로 고치면 담아 둔 화면으로 열리고 끊김 안내가 보이며, 다시 연결되면 안내가 사라진다.
test("한 번 본 어드민 화면은 인터넷이 끊겨도 다시 열리고, 끊김 안내를 보여 준다", async ({ page, context }) => {
  test.setTimeout(120_000);
  // 로그인하고 회원 화면을 한 번 본다.
  await page.goto("/login");
  await waitForServiceWorker(page);
  await page.getByLabel("비밀번호").fill("demo-admin");
  await page.getByRole("button", { name: "로그인" }).click();
  await expect(page).toHaveURL(/\/$/);
  await page.goto("/members");
  await expect(page.locator("table").first()).toBeVisible();

  // 인터넷을 끊고 새로 고친다.
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator("table").first()).toBeVisible();
  // 끊김 안내가 보이고
  const notice = page.getByRole("status").getByText(/인터넷 연결이 끊겼습니다/);
  await expect(notice).toBeVisible();
  // 다시 연결하면 안내가 사라진다.
  await context.setOffline(false);
  await expect(notice).toHaveCount(0);
});
