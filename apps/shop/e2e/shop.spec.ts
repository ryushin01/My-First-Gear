// 쇼핑몰 주요 흐름 E2E: 캐러셀, 목록 필터, 장바구니·결제, PC 견적, 데스크 셋업, 상담, 흑백 토글, 404, 저장값 복구, 그림 갤러리
import { expect, test } from "@playwright/test";

// 캐러셀을 키보드로 넘기고 상세를 연다.
test("캐러셀을 키보드로 넘기고 상세를 연다", async ({ page, isMobile }) => {
  test.skip(isMobile, "키보드 조작은 데스크톱에서 검사");
  await page.goto("/");
  const carousel = page.getByRole("region", { name: "추천 기어" });
  const next = carousel.getByRole("button", { name: /다음/ });
  await next.focus();
  await page.keyboard.press("ArrowRight");
  await expect(carousel.getByText("02 / 14")).toBeVisible();
  await page.keyboard.press("ArrowLeft");
  await expect(carousel.getByText("01 / 14")).toBeVisible();
  await carousel.getByRole("link", { name: /재생/ }).click();
  await expect(page).toHaveURL(/\/product\//);
});

// 캐러셀 옆 테이프를 마우스로 누르면 그 테이프가 가운데로 온다.
test("캐러셀 옆 테이프를 마우스로 누르면 그 테이프가 가운데로 온다", async ({ page, isMobile }) => {
  test.skip(isMobile, "옆 테이프가 보이는 데스크톱에서 검사");
  await page.goto("/");
  // 옆 테이프는 보조기기에서 숨긴 장식이라 역할로 찾을 수 없다. 화면에 보이는 오른쪽 끝을 누른다.
  const carousel = page.getByRole("region", { name: "추천 기어" });
  const box = await carousel.locator('[aria-label="2 / 14"]').boundingBox();
  if (!box) throw new Error("옆 테이프가 보이지 않습니다");
  await page.mouse.click(box.x + box.width * 0.85, box.y + box.height / 2);
  await expect(carousel.getByText("02 / 14")).toBeVisible();
  await expect(page).toHaveURL(/\/$/);
});

// 목록 필터와 정렬이 주소에 남는다.
test("목록 필터와 정렬이 주소에 남는다", async ({ page }) => {
  // 필터는 비제어 입력이라 하이드레이션 전에 눌러도 상태가 되돌아가지 않는다.
  await page.goto("/gear/gpu");
  await page.getByRole("checkbox", { name: "NVIDIA" }).check();
  await expect(page.getByRole("status").filter({ hasText: "개 상품" })).toHaveText("6개 상품"); // 1.16.0에 Founders Edition 3개가 더해짐
  await page.getByLabel("[Sort]").selectOption("price-asc");
  await expect(page).toHaveURL(/brand=NVIDIA/);
  await expect(page).toHaveURL(/sort=price-asc/);
  await page.reload();
  await expect(page.getByRole("checkbox", { name: "NVIDIA" })).toBeChecked();
  const names = await page.locator("main:visible ul li h3").allTextContents();
  expect(names[0]).toContain("RTX 5060");
});

// 전체 기어는 48개씩 보여 주고, 더 보기를 누르면 새로 보인 첫 상품으로 초점을 옮긴다.
test("전체 기어는 48개씩 보여 주고, 더 보기를 누르면 새로 보인 첫 상품으로 초점을 옮긴다", async ({ page }) => {
  await page.goto("/gear");
  const names = page.locator("main:visible ul li h3");
  await expect(names).toHaveCount(48);
  await page.getByRole("button", { name: /더 보기/ }).click();
  await expect(names).toHaveCount(96);
  await expect(page.locator(":focus")).toHaveAttribute("href", /^\/product\//);
});

// 장바구니에 담고 모의 결제 후 주문을 조회한다.
test("장바구니에 담고 모의 결제 후 주문을 조회한다", async ({ page }) => {
  await page.goto("/product/samsung-990-pro-2tb");
  await page.getByRole("button", { name: "장바구니 담기" }).click();
  await expect(page.getByRole("status").filter({ hasText: "담았습니다" })).toBeVisible();
  await expect(page.getByRole("link", { name: /장바구니/ }).first()).toContainText("[1]");

  // 단가는 어드민에서 바뀔 수 있으므로 화면의 단가로 합계를 확인한다.
  await page.goto("/cart");
  const unitText = await page.locator("main:visible li").first().locator(".text-mute-200.font-mono").textContent();
  const unit = Number(unitText!.replace(/[^0-9]/g, ""));
  await page.getByLabel("수량").fill("2");
  await expect(page.getByText(`${(unit * 2).toLocaleString("ko-KR")}원`).first()).toBeVisible();
  await page.getByRole("link", { name: "주문하기" }).click();

  // 빈 칸으로 제출하면 오류 요약에 초점이 간다
  await page.getByRole("button", { name: /결제하기/ }).click();
  await expect(page.locator(".error-summary:visible")).toBeFocused();
  await expect(page.getByLabel("받는 분")).toHaveAttribute("aria-invalid", "true");

  await page.getByLabel("받는 분").fill("김기어");
  await page.getByLabel("휴대폰 번호").fill("010-1234-5678");
  await page.getByLabel("배송 주소").fill("서울시 가상구 데모로 1");
  await page.getByRole("button", { name: /결제하기/ }).click();
  await expect(page.getByText("주문이 접수되었습니다.")).toBeVisible();
  const orderId = (await page.locator("dt:visible:has-text('[Order no.]') + dd").textContent())!.trim();
  expect(orderId).toMatch(/^MFG-\d{6}-\d{6}$/);
  await expect(page.getByRole("link", { name: /장바구니/ }).first()).not.toContainText("[");

  await page.goto("/orders");
  await page.getByLabel("주문 번호").fill(orderId);
  await page.getByLabel("받는 분 이름").fill("김기어");
  await page.getByRole("button", { name: "조회하기" }).click();
  await expect(page.getByText("결제 완료").first()).toBeVisible();
});

// PC 견적에서 호환성 오류를 알리고 해결하면 담을 수 있다.
test("PC 견적에서 호환성 오류를 알리고 해결하면 담을 수 있다", async ({ page }) => {
  await page.goto("/build");
  // 칸을 열어 상품을 고르는 도우미
  const pick = async (slot: string, product: string, hide = true) => {
    await page.getByRole("button", { name: new RegExp(`(고르기|바꾸기)\\s*:\\s*${slot}$`) }).click();
    const dialog = page.getByRole("dialog");
    if (!hide) await dialog.getByLabel("호환 안 되는 상품 숨기기").uncheck();
    await dialog.getByRole("button", { name: new RegExp(product) }).click();
    await expect(dialog).toBeHidden();
  };

  await pick("CPU", "라이젠7 9800X3D");
  // 소켓이 다른 보드
  await pick("메인보드", "Z890 Pro RS", false);
  await expect(page.getByText(/CPU 소켓\(AM5\)과 메인보드 소켓\(LGA1851\)이 다릅니다/).first()).toBeVisible();
  await expect(page.getByRole("button", { name: "견적 전체 장바구니 담기" })).toBeDisabled();

  await pick("메인보드", "TUF Gaming B650");
  await pick("메모리", "DDR5-5600 32GB");
  await pick("그래픽카드", "RTX 5070 Ti");
  await pick("SSD", "990 PRO");
  await pick("파워", "FOCUS GX-850");
  await pick("케이스", "토크");
  await pick("쿨러", "Peerless Assassin");
  await expect(page.getByText("호환성 확인을 마쳤습니다")).toBeVisible();

  await page.getByRole("button", { name: "견적 전체 장바구니 담기" }).click();
  await page.goto("/cart");
  await expect(page.getByText("조립 서비스 · 기본 조립", { exact: true })).toBeVisible();
  await expect(page.locator("main:visible li")).toHaveCount(9);
});

// 데스크 셋업에서 모니터암·책상 조합을 확인하고 한 번에 담는다.
test("데스크 셋업에서 모니터암·책상 조합을 확인하고 한 번에 담는다", async ({ page }) => {
  await page.goto("/setup");
  const pick = async (slot: string, product: string) => {
    await page.getByRole("button", { name: new RegExp(`(고르기|바꾸기)\\s*:\\s*${slot}$`) }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("button", { name: new RegExp(product) }).click();
    await expect(dialog).toBeHidden();
  };

  // "삼성전자 오디세이 OLED G9 G95SD"와 겹치지 않게 "삼성 오디세이"로 고른다.
  await pick("모니터", "삼성 오디세이 OLED G9");
  await pick("모니터암", "펠로우즈");
  await expect(page.getByText(/모니터암은 32인치까지 받칩니다/).first()).toBeVisible();
  await expect(page.getByRole("button", { name: "셋업 전체 장바구니 담기" })).toBeDisabled();

  await page.getByRole("button", { name: /빼기\s*:\s*모니터암$/ }).click();
  await pick("책상", "시크릿랩 MAGNUS Pro");
  await pick("스피커", "에디파이어 MR4");
  await expect(page.getByText(/스피커를 놓기 빠듯합니다/).first()).toBeVisible();
  await expect(page.getByText("조합 확인을 마쳤습니다")).toBeVisible();

  await page.getByRole("button", { name: "셋업 전체 장바구니 담기" }).click();
  await page.goto("/cart");
  await expect(page.locator("main:visible li")).toHaveCount(3);
});

// 공유받은 셋업을 열면 고르던 셋업으로 되돌릴 수 있다.
test("공유받은 셋업을 열면 고르던 셋업으로 되돌릴 수 있다", async ({ page }) => {
  await page.goto("/setup");
  await page.getByRole("button", { name: /고르기\s*:\s*마우스$/ }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: /MX Master 3S/ })
    .click();

  await page.goto(`/setup?s=${encodeURIComponent("chair:p-chair-001")}`);
  await expect(page.getByText("공유받은 셋업을 불러왔습니다")).toBeVisible();
  await expect(page).toHaveURL(/\/setup$/);
  await expect(page.getByText("허먼밀러 뉴 에어론")).toBeVisible();

  await page.getByRole("button", { name: "이전 셋업으로 되돌리기" }).click();
  await expect(page.getByText("로지텍 MX Master 3S")).toBeVisible();
  await expect(page.getByText("허먼밀러 뉴 에어론")).toBeHidden();
});

// 고가 상품은 상담 신청으로 받는다.
test("고가 상품은 상담 신청으로 받는다", async ({ page }) => {
  await page.goto("/product/lamborghini-aventador");
  await expect(page.getByRole("button", { name: "장바구니 담기" })).toHaveCount(0);
  await page.getByRole("link", { name: "구매 상담 신청" }).click();
  await expect(page.getByText("상담 상품: 람보르기니 아벤타도르")).toBeVisible();
  await page.getByLabel("이름").fill("김기어");
  await page.getByLabel("휴대폰 번호").fill("01012345678");
  await page.getByRole("button", { name: "상담 신청" }).click();
  await expect(page.getByText("상담 신청을 받았습니다.")).toBeVisible();
});

// 흑백 토글 상태가 유지된다.
test("흑백 토글 상태가 유지된다", async ({ page }) => {
  await page.goto("/");
  const toggle = page.getByRole("button", { name: /B&W/ });
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-bw", "on");
});

// 없는 주소는 브라운관 404 화면에서 다른 곳으로 안내하고 검색에 노출하지 않는다.
test("없는 주소는 브라운관 404 화면에서 다른 곳으로 안내하고 검색에 노출하지 않는다", async ({ page }) => {
  for (const path of ["/product/no-such-gear", "/gear/no-such-category", "/no-such-page"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1, name: "신호를 찾지 못했습니다" }), path).toBeVisible();
    await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute("content", /noindex/);
    await expect(page).toHaveTitle("신호를 찾지 못했습니다 · My First Gear");
  }
  await page.getByRole("link", { name: "전체 기어 보기" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "전체 기어" })).toBeVisible();
});

// 결제 중 연결이 끊기면 안내하고, 입력을 잠근 채 같은 내용으로 다시 결제할 수 있다.
test("결제 중 연결이 끊기면 안내하고, 입력을 잠근 채 같은 내용으로 다시 결제할 수 있다", async ({ page }) => {
  await page.goto("/product/samsung-990-pro-2tb");
  await page.getByRole("button", { name: "장바구니 담기" }).click();
  await page.goto("/checkout");
  await page.getByLabel("받는 분").fill("김기어");
  await page.getByLabel("휴대폰 번호").fill("010-1234-5678");
  await page.getByLabel("배송 주소").fill("서울시 가상구 데모로 1");
  // 서버 액션 요청(POST)만 한 번 끊는다
  let cut = false;
  // 회원 동기화도 같은 주소로 서버 액션을 보내므로 결제 요청(제출 번호가 든 본문)만 끊는다
  await page.route("**/checkout", (route) => {
    if (route.request().method() === "POST" && !cut && route.request().postData()?.includes("submissionId")) {
      cut = true;
      return route.abort("internetdisconnected");
    }
    return route.continue();
  });
  await page.getByRole("button", { name: /결제하기/ }).click();
  // 이미 접수됐을 수 있어 다른 내용으로 바꾸지 못하게 잠그고, 입력은 그대로 둔다
  await expect(page.getByRole("alert").filter({ hasText: "결제 결과를 확인하지 못했습니다" })).toBeVisible();
  await expect(page.getByLabel("받는 분")).toHaveValue("김기어");
  await expect(page.getByLabel("받는 분")).toBeDisabled();
  await page.getByRole("button", { name: "같은 내용으로 다시 결제" }).click();
  await expect(page.getByText("주문이 접수되었습니다.")).toBeVisible();
});

// 브라우저에 저장된 값이 깨져 있어도 화면이 열린다.
test("브라우저에 저장된 값이 깨져 있어도 화면이 열린다", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("mfg:cart", "{}");
    localStorage.setItem("mfg:build", '{"parts":null}');
    localStorage.setItem("mfg:recent", '"x"');
    localStorage.setItem("mfg:compare", "{}");
  });
  for (const path of ["/", "/build", "/compare", "/cart"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 }).first(), path).toBeVisible();
  }
  await expect(page.getByText("장바구니가 비어 있습니다.")).toBeVisible();
});

// 피닉스 키보드(사진 그림 3구도) 상세 갤러리에서 썸네일로 구도를 바꿔 볼 수 있다.
test("피닉스 키보드 상세 갤러리에서 썸네일로 구도 1·2를 바꿔 볼 수 있다", async ({ page }) => {
  await page.goto("/product/phoenix-keyboard");
  const group = page.getByRole("group", { name: "그림 구도" });
  await expect(page.getByRole("img", { name: "Phoenix Keyboard TKL 1" })).toHaveAttribute("src", "/art/phoenix-keyboard.webp");
  const first = group.getByRole("button", { name: "Phoenix Keyboard TKL 1 보기" });
  const second = group.getByRole("button", { name: "Phoenix Keyboard TKL 2 보기" });
  // 처음에는 대표 구도(1)가 눌린 상태다.
  await expect(first).toHaveAttribute("aria-pressed", "true");
  // 썸네일은 실제로 그려진다(깨진 이미지가 아님).
  await expect(second.locator("img")).toHaveJSProperty("complete", true);
  // 키보드로: 구도 1 썸네일에서 오른쪽 화살표로 구도 2 썸네일에 가서 Enter
  await first.focus();
  await page.keyboard.press("ArrowRight");
  await expect(second).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(second).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("img", { name: "Phoenix Keyboard TKL 2" })).toHaveAttribute("src", "/art/phoenix-keyboard--2.webp");
  await expect(page.getByText("2 그림을 보여 줍니다.")).toBeAttached();
  // 마우스로 다시 구도 1
  await first.click();
  await expect(page.getByRole("img", { name: "Phoenix Keyboard TKL 1" })).toBeVisible();
  // 그림 파일이 실제로 WebP로 내려온다.
  const res = await page.request.get("/art/phoenix-keyboard--2.webp");
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toContain("image/webp");
  // 구도가 하나뿐인 상품에는 썸네일 줄이 없다.
  await page.goto("/product/samsung-990-pro-2tb");
  await expect(page.getByRole("group", { name: "그림 구도" })).toHaveCount(0);
});
