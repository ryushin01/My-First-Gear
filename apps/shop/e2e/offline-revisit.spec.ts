import { expect, test, type Page } from "@playwright/test";

/**
 * 재방문 오프라인: 서비스 워커(public/sw.js)가 한 번 본 화면과 정적 파일을 기기에 담아 두어,
 * 인터넷이 끊겨도 그 화면을 다시 열 수 있고 끊김 안내(role="status")를 보여 줍니다. 본 적 없는 화면은 오프라인 안내 화면입니다.
 * 서비스 워커가 화면을 맡을 때까지 기다린다.
 */
async function waitForServiceWorker(page: Page) {
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (navigator.serviceWorker.controller) return;
    await new Promise((resolve) => navigator.serviceWorker.addEventListener("controllerchange", resolve, { once: true }));
  });
}

// 한 번 본 화면은 인터넷이 끊겨도 다시 열리고, 끊김 안내를 보여 준다.
test("한 번 본 화면은 인터넷이 끊겨도 다시 열리고, 끊김 안내를 보여 준다", async ({ page, context }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  // 홈을 열어 서비스 워커를 준비하고 분류 화면을 한 번 본다.
  await page.goto("/");
  await waitForServiceWorker(page);
  await page.goto("/gear/gpu");
  await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();

  // 인터넷을 끊고 새로 고치면 담아 둔 화면이 열리고 가격이 보이며 끊김 안내가 나온다.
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

// 본 적 없는 화면을 인터넷 없이 열면 오프라인 안내 화면과 홈 링크를 보여 준다.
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

// 한 번 본 피닉스 키보드 상세는 인터넷이 끊겨도 구도 2 그림이 뜬다.
test("한 번 본 피닉스 키보드 상세는 인터넷이 끊겨도 구도 2 그림이 뜬다", async ({ page, context }) => {
  await page.goto("/");
  await waitForServiceWorker(page);
  await page.goto("/product/phoenix-keyboard");
  const group = page.getByRole("group", { name: "그림 구도" });
  // 구도 2 그림을 한 번 불러 두고
  await group.getByRole("button", { name: "Phoenix Keyboard TKL 2 보기" }).click();
  await expect(page.getByRole("img", { name: "Phoenix Keyboard TKL 2" })).toHaveJSProperty("complete", true);

  // 인터넷을 끊고 새로 고쳐도 같은 그림 파일이 담아 둔 것으로 열린다.
  await context.setOffline(true);
  await page.reload();
  await expect(group.getByRole("button", { name: "Phoenix Keyboard TKL 2 보기" })).toBeVisible();
  await group.getByRole("button", { name: "Phoenix Keyboard TKL 2 보기" }).click();
  const second = page.getByRole("img", { name: "Phoenix Keyboard TKL 2" });
  await expect(second).toHaveAttribute("src", "/art/phoenix-keyboard--2.webp");
  await expect.poll(() => second.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
});
