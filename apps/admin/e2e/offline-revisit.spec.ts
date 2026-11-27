import { expect, test, type Page } from "@playwright/test";

/** 재방문 오프라인: 한 번 본 어드민 화면은 인터넷이 끊겨도 다시 열리고, 끊김 안내(role="status")를 보여 줍니다. */
async function waitForServiceWorker(page: Page) {
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (navigator.serviceWorker.controller) return;
    await new Promise((resolve) => navigator.serviceWorker.addEventListener("controllerchange", resolve, { once: true }));
  });
}

test("한 번 본 어드민 화면은 인터넷이 끊겨도 다시 열리고, 끊김 안내를 보여 준다", async ({ page, context }) => {
  test.setTimeout(120_000);
  await page.goto("/login");
  await waitForServiceWorker(page);
  await page.getByLabel("비밀번호").fill("demo-admin");
  await page.getByRole("button", { name: "로그인" }).click();
  await expect(page).toHaveURL(/\/$/);
  await page.goto("/members");
  await expect(page.locator("table").first()).toBeVisible();

  await context.setOffline(true);
  await page.reload();
  await expect(page.locator("table").first()).toBeVisible();
  const notice = page.getByRole("status").getByText(/인터넷 연결이 끊겼습니다/);
  await expect(notice).toBeVisible();
  await context.setOffline(false);
  await expect(notice).toHaveCount(0);
});
