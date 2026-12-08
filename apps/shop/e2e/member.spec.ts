// 쇼핑몰 회원 E2E: 가입·로그인, 후기·찜, 주문·견적·문의, 중복 제출, 응답이 끊긴 결제, 세션이 사라진 화면, 다른 회원 장바구니 분리
import { expect, test, type Page } from "@playwright/test";

/** 가입하는 도우미(이메일은 시험마다 새로 만든다). */
async function signup(page: Page) {
  const email = `e2e-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.com`;
  // 빈 칸으로 제출하면 오류 요약을 보여 준다
  await page.goto("/signup?next=/my");
  await page.getByRole("button", { name: "가입하기" }).click();
  await expect(page.locator(".error-summary:visible")).toBeFocused();
  await page.getByRole("textbox", { name: "이름", exact: true }).fill("테스트회원");
  await page.getByRole("textbox", { name: "이메일", exact: true }).fill(email);
  await page.getByLabel(/^비밀번호/).fill("password1");
  await page.getByLabel(/개인정보/).check();
  await page.getByRole("button", { name: "가입하기" }).click();
  await expect(page.getByRole("heading", { name: "테스트회원님의 채널" })).toBeVisible();
  return email;
}

// 데모 계정으로 로그인하고 로그아웃한다.
test("데모 계정으로 로그인하고 로그아웃한다", async ({ page }) => {
  await page.goto("/my");
  await expect(page).toHaveURL(/\/login\?next=(%2F|\/)my/);
  await page.getByRole("textbox", { name: "이메일", exact: true }).fill("demo@myfirstgear.dev");
  await page.getByLabel(/^비밀번호/).fill("틀림");
  await page.getByRole("button", { name: "로그인" }).click();
  // 틀린 비밀번호는 안내가 나오고
  // 실패해도 입력한 이메일은 그대로 남는다 (KWCAG 7.3.4)
  await expect(page.getByRole("alert").filter({ hasText: "맞지 않습니다" })).toBeVisible();
  await expect(page.getByRole("textbox", { name: "이메일", exact: true })).toHaveValue("demo@myfirstgear.dev");
  await page.getByLabel(/^비밀번호/).fill("demo1234");
  await page.getByRole("button", { name: "로그인" }).click();
  await expect(page.getByRole("heading", { name: "김기어님의 채널" })).toBeVisible();
  await expect(page.getByRole("link", { name: /페이지 \(김기어님\)/ })).toBeVisible();
  await page.getByRole("button", { name: "로그아웃" }).click();
  await expect(page.getByRole("link", { name: "로그인" })).toBeVisible();
});

// 데모 회원으로 둘러보기: 가입 없이 데모 계정으로 들어가고, Auth.js 세션 쿠키는 HttpOnly·SameSite=Lax다.
test("데모 회원으로 둘러보기: 가입 없이 데모 계정으로 들어가고, Auth.js 세션 쿠키는 HttpOnly·SameSite=Lax다", async ({ page, context }) => {
  await page.goto("/login?next=/my");
  await page.getByRole("button", { name: "데모 회원으로 둘러보기" }).click();
  await expect(page.getByRole("heading", { name: "김기어님의 채널" })).toBeVisible();
  const cookies = await context.cookies();
  const session = cookies.find((c) => c.name === "authjs.session-token");
  // 1.8.x의 세션 쿠키는 더 이상 쓰지 않는다
  expect(session).toMatchObject({ httpOnly: true, sameSite: "Lax" });
  expect(cookies.map((c) => c.name)).not.toContain("mfg_session");
});

// 회원은 후기와 질문을 남기고 찜한다(후기 작성자 이름은 가려서 보인다).
test("회원은 후기와 질문을 남기고 찜한다", async ({ page }) => {
  await signup(page);
  await page.goto("/product/wd-black-sn850x-1tb");
  await page.getByRole("radio", { name: "4점" }).check();
  await page.getByLabel("후기 내용").fill("부팅이 빨라졌어요. 만족합니다.");
  await page.getByRole("button", { name: "후기 등록" }).click();
  await expect(page.getByText("후기를 등록했습니다.")).toBeVisible();
  await expect(page.getByText("부팅이 빨라졌어요. 만족합니다.").filter({ visible: true }).first()).toBeVisible();
  await expect(page.getByText("테***").first()).toBeVisible();

  await page.getByLabel("상품 질문").fill("방열판이 함께 오나요?");
  await page.getByRole("button", { name: "질문 등록" }).click();
  await expect(page.getByText("방열판이 함께 오나요?")).toBeVisible();

  const wish = page.getByRole("button", { name: "찜하기" });
  await expect(wish).toBeEnabled();
  await wish.click();
  await expect(wish).toHaveAttribute("aria-pressed", "true");
  await page.goto("/my#my-wish");
  await expect(page.getByRole("link", { name: "WD BLACK SN850X 1TB" })).toBeVisible();
});

// 회원 주문, 견적 저장, 1:1 문의가 마이페이지에 모인다.
test("회원 주문, 견적 저장, 1:1 문의가 마이페이지에 모인다", async ({ page }) => {
  await signup(page);
  await page.goto("/build");
  await page.getByRole("button", { name: /고르기\s*:\s*CPU$/ }).click();
  await page.getByRole("dialog").getByRole("button", { name: /9600X/ }).click();
  await page.getByLabel("견적 이름").fill("사무용 견적");
  await page.getByRole("button", { name: "견적 저장" }).click();
  await expect(page.getByText(/"사무용 견적" 견적을 마이페이지에 저장했습니다/)).toBeVisible();

  await page.goto("/product/samsung-ddr5-5600-32gb-kit");
  await page.getByRole("button", { name: "장바구니 담기" }).click();
  await page.goto("/checkout");
  await page.getByLabel("받는 분").fill("테스트회원");
  await page.getByLabel("휴대폰 번호").fill("010-1234-5678");
  await page.getByLabel("배송 주소").fill("서울시 가상구 데모로 1");
  await page.getByRole("button", { name: /결제하기/ }).click();
  const orderId = (await page.locator("dt:visible:has-text('[Order no.]') + dd").textContent())!.trim();

  await page.goto("/my");
  await expect(page.getByRole("rowheader", { name: orderId })).toBeVisible();
  await expect(page.getByText("사무용 견적", { exact: true })).toBeVisible();
  await page.getByRole("link", { name: /불러오기\s*:\s*사무용 견적/ }).click();
  await expect(page.getByText("AMD 라이젠5 9600X")).toBeVisible();

  await page.goto("/my#my-inquiries");
  await page.getByRole("button", { name: "문의 접수" }).click();
  await expect(page.locator(".error-summary:visible")).toBeFocused();
  await page.getByLabel(/문의 유형/).selectOption("delivery");
  await page.getByLabel("제목").fill("배송 일정 문의");
  await page.getByLabel("문의 내용").fill("조립 PC는 언제 출고되나요?");
  await page.getByRole("button", { name: "문의 접수" }).click();
  await expect(page.getByText("문의를 접수했습니다.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "배송 일정 문의" })).toBeVisible();
});

// 로그인하지 않으면 후기·질문 대신 로그인 안내를 보여 준다.
test("로그인하지 않으면 후기·질문 대신 로그인 안내를 보여 준다", async ({ page }) => {
  await page.goto("/product/antec-torque");
  await expect(page.getByText("부품이 다 보여서 책상 위 오브제가 됐습니다.")).toBeVisible();
  await expect(page.getByText(/450mm까지 장착할 수 있어/)).toBeVisible();
  await expect(page.getByRole("button", { name: "후기 등록" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "로그인" }).nth(1)).toBeVisible();
});

// 결제와 질문 등록을 빠르게 두 번 눌러도 한 번만 저장된다.
test("결제와 질문 등록을 빠르게 두 번 눌러도 한 번만 저장된다", async ({ page }) => {
  await signup(page);
  await page.goto("/product/samsung-990-pro-2tb");
  await page.getByRole("button", { name: "장바구니 담기" }).click();
  await page.goto("/checkout");
  await page.getByLabel("받는 분").fill("테스트회원");
  await page.getByLabel("휴대폰 번호").fill("010-1234-5678");
  await page.getByLabel("배송 주소").fill("서울시 가상구 데모로 1");
  await page.getByRole("button", { name: /결제하기/ }).dblclick();
  await expect(page.getByText("주문이 접수되었습니다.")).toBeVisible();
  await page.goto("/my");
  await expect(page.getByRole("table", { name: "회원 주문 내역" }).getByRole("rowheader")).toHaveCount(1);

  const question = `중복 확인 ${Date.now()}`;
  await page.goto("/product/samsung-990-pro-2tb");
  await page.getByLabel("상품 질문").fill(question);
  await page.getByRole("button", { name: "질문 등록" }).dblclick();
  await expect(page.getByText("질문을 등록했습니다.", { exact: false })).toBeVisible();
  await page.reload();
  await expect(page.getByText(question, { exact: true })).toHaveCount(1);
});

// 결제 응답만 끊겨 다시 눌러도 주문은 하나만 생긴다.
test("결제 응답만 끊겨 다시 눌러도 주문은 하나만 생긴다", async ({ page }) => {
  await signup(page);
  await page.goto("/product/samsung-990-pro-2tb");
  await page.getByRole("button", { name: "장바구니 담기" }).click();
  await page.goto("/checkout");
  await page.getByLabel("받는 분").fill("테스트회원");
  await page.getByLabel("휴대폰 번호").fill("010-1234-5678");
  // 첫 결제는 서버까지 가서 주문이 저장되지만 응답이 브라우저에 오지 않는다.
  await page.getByLabel("배송 주소").fill("서울시 가상구 데모로 1");
  let cut = false;
  // 회원 동기화도 같은 주소로 서버 액션을 보내므로 결제 요청(제출 번호가 든 본문)만 끊는다
  await page.route("**/checkout", async (route) => {
    if (route.request().method() === "POST" && !cut && route.request().postData()?.includes("submissionId")) {
      cut = true;
      await route.fetch();
      return route.abort("internetdisconnected");
    }
    return route.continue();
  });
  await page.getByRole("button", { name: /결제하기/ }).click();
  // 새로 고쳐도 같은 요청이 남아 입력은 잠기고, 같은 제출 번호로 결과를 확인한다
  await expect(page.getByRole("alert").filter({ hasText: "결제 결과를 확인하지 못했습니다" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("alert").filter({ hasText: "결제 결과를 확인하지 못했습니다" })).toBeVisible();
  await expect(page.getByLabel("받는 분")).toBeDisabled();
  await page.getByRole("button", { name: "같은 내용으로 다시 결제" }).click();
  await expect(page.getByText("주문이 접수되었습니다.")).toBeVisible();
  await page.goto("/my");
  await expect(page.getByRole("table", { name: "회원 주문 내역" }).getByRole("rowheader")).toHaveCount(1);
});

// 서버 세션이 사라지면 머리글·찜·후기 폼이 로그인 전 모습으로 돌아간다.
test("서버 세션이 사라지면 머리글·찜·후기 폼이 로그인 전 모습으로 돌아간다", async ({ page, context }) => {
  await signup(page);
  // 세션 쿠키만 지운다: 화면 표시용 쿠키는 남고 서버 세션은 없는 상태(데모 초기화·만료와 같다)
  await expect(page.getByRole("link", { name: /페이지 \(테스트회원님\)/ })).toBeVisible();
  await context.clearCookies({ name: "authjs.session-token" });
  await page.goto("/product/antec-torque");
  const menu = page.getByRole("navigation", { name: "주요 메뉴" });
  await expect(menu.getByRole("link", { name: "로그인" })).toBeVisible();
  await expect(page.getByRole("link", { name: "로그인하고 찜하기" })).toBeVisible();
  await expect(page.getByLabel("후기 내용")).toHaveCount(0);
  expect((await context.cookies()).map((c) => c.name)).not.toContain("mfg_member");
});

// 로그아웃하면 이 기기의 회원 장바구니를 비우고, 다시 로그인하면 돌아온다.
test("로그아웃하면 이 기기의 회원 장바구니를 비우고, 다시 로그인하면 돌아온다", async ({ page }) => {
  // 회원 장바구니를 불러와 합친 뒤에 담는다(그 전에 담은 것은 합칠 때 저장한다)
  const email = await signup(page);
  const synced = page.waitForResponse((r) => r.request().method() === "POST" && r.url().includes("/product/"));
  await page.goto("/product/samsung-990-pro-2tb");
  await synced;
  await page.getByRole("button", { name: "장바구니 담기" }).click();
  // 0.8초 모아 두는 저장을 기다리지 않고 바로 로그아웃한다. 로그아웃이 남은 저장을 먼저 보낸다.
  await expect(page.getByRole("link", { name: /장바구니/ }).first()).toContainText("[1]");
  await page.getByRole("link", { name: /페이지 \(테스트회원님\)/ }).click();
  await page.getByRole("button", { name: "로그아웃" }).click();
  await page.waitForURL(/\/$/);
  await expect(page.getByRole("link", { name: /장바구니/ }).first()).not.toContainText("[");

  await page.goto("/login");
  await page.getByRole("textbox", { name: "이메일", exact: true }).fill(email);
  await page.getByLabel(/^비밀번호/).fill("password1");
  await page.getByRole("button", { name: "로그인" }).click();
  await page.waitForURL(/\/my/);
  await expect(page.getByRole("link", { name: /장바구니/ }).first()).toContainText("[1]");
});

// 로그아웃하지 않고 같은 기기에서 다른 회원으로 가입해도 이전 회원의 장바구니가 합쳐지지 않는다.
test("로그아웃하지 않고 같은 기기에서 다른 회원으로 가입해도 이전 회원의 장바구니가 합쳐지지 않는다", async ({ page }) => {
  await signup(page);
  const synced = page.waitForResponse((r) => r.request().method() === "POST" && r.url().includes("/product/"));
  await page.goto("/product/samsung-990-pro-2tb");
  await synced;
  await page.getByRole("button", { name: "장바구니 담기" }).click();
  const cartLink = page.getByRole("link", { name: /장바구니/ }).first();
  // 공용 컴퓨터: 다른 사람이 로그아웃하지 않은 채 새로 가입한다
  await expect(cartLink).toContainText("[1]");
  await signup(page);
  await expect(cartLink).not.toContainText("[");
  await page.goto("/cart");
  await expect(cartLink).not.toContainText("[");
});
