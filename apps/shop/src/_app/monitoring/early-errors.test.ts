// 모니터링 초기화 시험: Sentry를 늦게 받아도 초기 오류가 빠지지 않는지, 민감한 정보를 보내지 않는지 본다.
import { afterEach, expect, it, vi } from "vitest";

/** Sentry 이벤트와 처리기 모양(시험용) */
type SentryEvent = { exception?: { values?: { mechanism?: unknown }[] } };
type EventProcessor = (event: SentryEvent) => SentryEvent;

/** Sentry 함수를 가짜로 바꾸기 위한 공유 상태(모킹보다 먼저 만들어야 한다). */
const sentry = vi.hoisted(() => {
  const processors: EventProcessor[] = [];
  return {
    processors,
    init: vi.fn(),
    captureException: vi.fn(),
    captureMessage: vi.fn(),
    // withScope: 이벤트 처리기를 모아 둔다.
    withScope: vi.fn((callback: (scope: unknown) => void) =>
      callback({ addEventProcessor: (processor: EventProcessor) => processors.push(processor) }),
    ),
  };
});
// ./sentry와 web-vitals를 가짜로 바꾼다.
vi.mock("./sentry", () => sentry);
vi.mock("web-vitals", () => ({ onCLS() {}, onINP() {}, onLCP() {}, onFCP() {}, onTTFB() {} }));

// 시험마다 타이머·가짜·환경 변수·모듈을 되돌린다.
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  vi.resetModules();
});

// load가 10초 안에 오지 않으면 한가할 때를 기다리지 않고 10초에 Sentry를 받는다.
it("load가 10초 안에 오지 않으면 한가할 때를 기다리지 않고 10초에 Sentry를 받는다", async () => {
  // 가짜 타이머로 시간을 감는다.
  vi.useFakeTimers();
  // 문서가 아직 로딩 중인 것으로 만든다.
  // 한가한 때가 오지 않는 브라우저: 기한에 다시 requestIdleCallback을 기다리면 받지 못합니다.
  vi.spyOn(document, "readyState", "get").mockReturnValue("loading");
  const idleWindow = window as unknown as { requestIdleCallback?: () => number };
  const original = idleWindow.requestIdleCallback;
  idleWindow.requestIdleCallback = vi.fn(() => 0);
  // DSN(전송 주소)이 있는 것으로 만들고
  vi.stubEnv("NEXT_PUBLIC_SENTRY_DSN", "https://key@o1.ingest.sentry.io/1");
  // 모니터링 시작 함수를 가져온다.
  const { initMonitoring } = await import("./index");
  sentry.init.mockClear();

  // 시험이 끝나면 원래 함수를 되돌린다.
  try {
    initMonitoring();
    // 9초까지는 아직 받지 않고
    await vi.advanceTimersByTimeAsync(9_000);
    expect(sentry.init).not.toHaveBeenCalled();
    // 10초가 되면 한 번 받는다.
    await vi.advanceTimersByTimeAsync(1_000);
    await vi.waitFor(() => expect(sentry.init).toHaveBeenCalledTimes(1));
  } finally {
    if (original) idleWindow.requestIdleCallback = original;
    else delete idleWindow.requestIdleCallback;
  }
});

// load가 10초 안에 오면 기한을 거두고 한가할 때를 기다린다.
it("load가 10초 안에 오면 기한을 거두고 한가할 때를 기다린다", async () => {
  vi.useFakeTimers();
  // 한가할 때 부를 함수를 모아 두었다가 직접 부릅니다.
  vi.spyOn(document, "readyState", "get").mockReturnValue("loading");
  const idleCallbacks: Array<() => void> = [];
  const idleWindow = window as unknown as { requestIdleCallback?: (callback: () => void) => number };
  const original = idleWindow.requestIdleCallback;
  idleWindow.requestIdleCallback = vi.fn((callback: () => void) => idleCallbacks.push(callback));
  vi.stubEnv("NEXT_PUBLIC_SENTRY_DSN", "https://key@o1.ingest.sentry.io/1");
  const { initMonitoring } = await import("./index");
  sentry.init.mockClear();

  try {
    initMonitoring();
    await vi.advanceTimersByTimeAsync(9_000);
    // 9초에 load 이벤트가 오면
    // 10초가 지나도 한가할 때가 오기 전에는 받지 않습니다.
    window.dispatchEvent(new Event("load"));
    await vi.advanceTimersByTimeAsync(2_000);
    expect(sentry.init).not.toHaveBeenCalled();
    // 한가할 때를 직접 만들어 주면 그제야 한 번 받는다.
    for (const callback of idleCallbacks) callback();
    await vi.waitFor(() => expect(sentry.init).toHaveBeenCalledTimes(1));
  } finally {
    if (original) idleWindow.requestIdleCallback = original;
    else delete idleWindow.requestIdleCallback;
  }
});

// Sentry를 받기 전에 난 오류도 준비되면 처리되지 않은 오류로 보낸다.
it("Sentry를 받기 전에 난 오류도 준비되면 처리되지 않은 오류로 보낸다", async () => {
  vi.stubEnv("NEXT_PUBLIC_SENTRY_DSN", "https://key@o1.ingest.sentry.io/1");
  const { initMonitoring } = await import("./index");

  initMonitoring();
  // 시작 직후 첫 화면 오류가 나면
  const error = new Error("첫 화면 오류");
  window.dispatchEvent(new ErrorEvent("error", { error }));

  // Sentry가 준비된 뒤 그 오류를 보내고
  await vi.waitFor(() => expect(sentry.captureException).toHaveBeenCalledWith(error));
  // 처리기가 이벤트를 "처리되지 않은 오류(onerror)"로 바꾼다.
  const event = { exception: { values: [{ mechanism: { type: "generic", handled: true } }] } };
  for (const process of sentry.processors) process(event);
  expect(event.exception.values[0]?.mechanism).toEqual({ type: "onerror", handled: false });
});

// 콘솔·세션·브레드크럼 연동은 끈다.
it("콘솔·세션·브레드크럼 연동은 끈다", async () => {
  vi.stubEnv("NEXT_PUBLIC_SENTRY_DSN", "https://key@o1.ingest.sentry.io/1");
  const { initMonitoring } = await import("./index");

  initMonitoring();
  await vi.waitFor(() => expect(sentry.init).toHaveBeenCalled());
  const { integrations } = sentry.init.mock.calls.at(-1)![0];
  const kept = integrations(["Console", "BrowserSession", "Breadcrumbs", "GlobalHandlers"].map((name) => ({ name })));
  // 오류 처리기(GlobalHandlers)만 남긴다.
  expect(kept.map(({ name }: { name: string }) => name)).toEqual(["GlobalHandlers"]);
  // 감싼 콜백의 인수는 보내지 않습니다.

  const { beforeSend } = sentry.init.mock.calls.at(-1)![0];
  // 보내기 전에 인수와 직렬화된 값을 지우고
  expect(beforeSend({ extra: { arguments: ["secret"], __serialized__: { email: "a@b.c" }, other: 1 } })).toEqual({ extra: { other: 1 } });
  // 주소의 # 뒤 조각(토큰 등)도 지운다.
  expect(beforeSend({ request: { url: "https://example.com/login#access_token=secret" } })).toEqual({
    request: { url: "https://example.com/login" },
  });
});
