import { expect, test, type Page } from "@playwright/test";

/**
 * 재방문 오프라인: 서비스 워커(public/sw.js)가 한 번 본 화면과 정적 파일을 기기에 담아 두어,
 * 인터넷이 끊겨도 그 화면을 다시 열 수 있고 끊김 안내(role="status")를 보여 줍니다. 본 적 없는 화면은 오프라인 안내 화면입니다.
 */
async function waitForServiceWorker(page: Page) {
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (navigator.serviceWorker.controller) return;
    await new Promise((resolve) => navigator.serviceWorker.addEventListener("controllerchange", resolve, { once: true }));
  });
}

test("한 번 본 화면은 인터넷이 끊겨도 다시 열리고, 끊김 안내를 보여 준다", async ({ page, context }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await waitForServiceWorker(page);
  await page.goto("/gear/gpu");
  await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();

  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
  await expect(page.locator("main:visible")).toContainText("원");
  const notice = page.getByRole("status").getByText(/인터넷 연결이 끊겼습니다/);
  await expect(notice).toBeVisible();

  // 다시 연결되면 안내가 사라진다
  await context.setOffline(false);
  await expect(notice).toHaveCount(0);
  expect(errors, "런타임 오류").toEqual([]);
});

test("본 적 없는 화면을 인터넷 없이 열면 오프라인 안내 화면과 홈 링크를 보여 준다", async ({ page, context }) => {
  await page.goto("/");
  await waitForServiceWorker(page);
  await context.setOffline(true);
  await page.goto("/compare");
  await expect(page).toHaveTitle(/오프라인/);
  await expect(page.getByRole("heading", { level: 1, name: "인터넷에 연결되어 있지 않습니다" })).toBeVisible();
  await page.getByRole("link", { name: "홈으로" }).click();
  await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
  await expect(page).toHaveURL(/\/$/);
});

test("한 번 본 피닉스 키보드 상세는 인터넷이 끊겨도 앞면·후면 그림이 뜬다", async ({ page, context }) => {
  await page.goto("/");
  await waitForServiceWorker(page);
  await page.goto("/product/phoenix-keyboard");
  const group = page.getByRole("group", { name: "그림 구도" });
  await group.getByRole("button", { name: "피닉스 키보드 후면 보기" }).click();
  await expect(page.getByRole("img", { name: "피닉스 키보드 후면" })).toHaveJSProperty("complete", true);

  await context.setOffline(true);
  await page.reload();
  await expect(group.getByRole("button", { name: "피닉스 키보드 후면 보기" })).toBeVisible();
  await group.getByRole("button", { name: "피닉스 키보드 후면 보기" }).click();
  const rear = page.getByRole("img", { name: "피닉스 키보드 후면" });
  await expect(rear).toHaveAttribute("src", "/art/phoenix-keyboard--rear.svg");
  await expect.poll(() => rear.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
});
