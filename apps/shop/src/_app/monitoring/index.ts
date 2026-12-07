// 성능 지표 타입
import type { Metric } from "web-vitals";

/** Sentry 모듈 타입(나중에 받는다) */
type SentryModule = typeof import("./sentry");

/** Sentry 전송 주소(DSN). 없으면 모니터링 전송을 하지 않는다. */
const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;
/** Sentry를 받기 전에 모아 둘 오류 수. 오류가 반복돼도 메모리를 계속 쓰지 않게 한다. */

const MAX_EARLY_ERRORS = 20;
/** 방문 기록(세션), 이동·클릭 기록(브레드크럼), 콘솔 기록은 모으지 않습니다. */

const OFF_INTEGRATIONS = new Set(["BrowserSession", "Breadcrumbs", "Console"]);

/** 받아 온 Sentry(없으면 undefined) */
let sentry: Promise<SentryModule | undefined> | undefined;
/**
 * 브라우저의 오류·성능 모니터링을 켭니다. `instrumentation-client.ts`가 화면을 그리기 전에 부릅니다.
 * 첫 화면을 무겁게 하지 않도록 Sentry와 web-vitals는 나중에 따로 받습니다.
 * - NEXT_PUBLIC_SENTRY_DSN이 있으면 처리하지 못한 오류와 나쁜(poor) Web Vitals를 Sentry로 보냅니다.
 * - 없으면 Sentry를 번들에 넣지 않고, 개발 모드에서만 Web Vitals를 콘솔에 찍습니다.
 */

export function initMonitoring() {
  // 서버에서는 하지 않는다.
  if (typeof window === "undefined") return;

  // Sentry를 받는 동안 난 오류(첫 화면 그리기 등)를 모아 두었다가, 준비되면 보냅니다.
  if (dsn) {
    const early: { error: unknown; type: string }[] = [];
    // 모아 두는 함수(최대 개수까지만)
    const keep = (error: unknown, type: string) => {
      if (early.length < MAX_EARLY_ERRORS) early.push({ error, type });
    };
    // 오류와 거부된 약속을 듣는 처리기
    const onError = (event: ErrorEvent) => keep(event.error ?? event.message, "onerror");
    const onRejection = (event: PromiseRejectionEvent) => keep(event.reason, "onunhandledrejection");
    // AbortController 하나로 리스너를 해제한다.
    const buffering = new AbortController();
    window.addEventListener("error", onError, { signal: buffering.signal });
    window.addEventListener("unhandledrejection", onRejection, { signal: buffering.signal });
    // 모으기를 멈추는 함수
    const stopBuffering = () => buffering.abort();

    // 첫 그리기 뒤 한가할 때까지 기다렸다가
    sentry = afterFirstPaint()
      // Sentry를 받아
      .then(() => import("./sentry"))
      .then((Sentry) => {
        // 초기화한다.
        Sentry.init({
          dsn,
          // 운영·개발 구분과 배포 버전
          environment: process.env.NODE_ENV,
          // 오류 내용만 남깁니다. 사용자 정보·쿠키·헤더·쿼리 문자열은 모으지 않습니다.
          release: process.env.NEXT_PUBLIC_RELEASE,
          dataCollection: {
            userInfo: false,
            cookies: false,
            httpHeaders: false,
            httpBodies: [],
            urlQueryParams: false,
            stackFrameVariables: false,
          },
          // 끄기로 한 연동(세션·브레드크럼·콘솔)은 뺀다.
          // 오류 내용이 아닌 것은 지웁니다. 감싼 콜백이 던진 오류에는 그 콜백의 인수(입력 이벤트 등)가 extra.arguments로 붙습니다.
          integrations: (defaults) => defaults.filter(({ name }) => !OFF_INTEGRATIONS.has(name)),
          beforeSend(event) {
            if (event.extra) {
              // Error가 아닌 일반 객체로 거부된 Promise는 그 필드 값(이메일·토큰 등)이 여기에 담깁니다.
              delete event.extra.arguments;
              delete event.extra.__serialized__;
              // 주소의 # 뒤(로그인 토큰 등)는 보내지 않습니다.
            }
            if (event.request?.url) event.request.url = event.request.url.split("#")[0];
            return event;
          },
        });
        // 준비되었으니 모으기를 멈추고
        stopBuffering();
        // 모아 둔 오류를 "처리되지 않은 오류"로 보낸다.
        for (const { error, type } of early.splice(0)) captureUnhandled(Sentry, error, type);
        return Sentry;
        // Sentry를 받지 못해도 앱은 그대로 돕니다.
      })
      .catch(() => {
        stopBuffering();
        return undefined;
      });
  }
  // 보낼 곳도 찍을 곳도 없으면(DSN 없는 배포) 지표 관찰기를 달지 않습니다.

  if (!dsn && process.env.NODE_ENV !== "development") return;

  // 성능 지표 라이브러리를 나중에 받아
  void import("web-vitals")
    .then(({ onCLS, onINP, onLCP, onFCP, onTTFB }) => {
      // 다섯 지표(CLS·INP·LCP·FCP·TTFB)를 보고 함수에 연결한다.
      for (const subscribe of [onCLS, onINP, onLCP, onFCP, onTTFB]) subscribe(reportMetric);
      // 지표를 받지 못해도 앱은 그대로 돕니다.
    })
    .catch(() => undefined);
}

/** 지표 하나를 보고한다. */
export function reportMetric(metric: Metric) {
  // 개발 모드에서는 콘솔에 한 줄 찍는다.
  if (process.env.NODE_ENV === "development") {
    console.debug(`[web-vitals] ${metric.name} ${metric.value.toFixed(1)} (${metric.rating})`);
  }
  // Sentry가 없거나 나쁜 지표가 아니면 보내지 않는다.
  // CLS·INP는 다른 화면으로 옮긴 뒤에 알려질 수 있어, 지표가 속한 쪽의 주소를 씁니다.
  if (!sentry || metric.rating !== "poor") return;
  const path = metric.navigationURL ? new URL(metric.navigationURL, location.origin).pathname : location.pathname;
  // Sentry가 준비되면 경고로 지표 이름·등급·경로와 값을 보낸다.
  void sentry.then((Sentry) =>
    Sentry?.captureMessage(`Web Vitals 나쁨: ${metric.name}`, {
      level: "warning",
      tags: { metric: metric.name, rating: metric.rating, path },
      extra: { value: metric.value, id: metric.id, navigationType: metric.navigationType },
    }),
  );
}
/** 오류 경계(error.tsx)에서 잡은 오류를 보냅니다. */

export function reportError(error: unknown) {
  if (!sentry) return;
  void sentry.then((Sentry) => Sentry?.captureException(error));
}
/**
 * 전역 오류 처리기가 잡은 것처럼 "처리되지 않은 오류"로 표시해 보냅니다.
 * captureException은 기본으로 handled: true를 붙이므로 이벤트 처리기에서 바꿉니다.
 */

function captureUnhandled(Sentry: SentryModule, error: unknown, type: string) {
  Sentry.withScope((scope) => {
    // 이벤트의 오류 종류를 처리되지 않은 것(handled: false)으로 바꾼다.
    scope.addEventProcessor((event) => {
      for (const value of event.exception?.values ?? []) value.mechanism = { type, handled: false };
      return event;
    });
    Sentry.captureException(error);
  });
}
/**
 * 페이지를 다 받은 뒤(load) 브라우저가 한가할 때 풀립니다. 첫 화면을 그리는 동안 Sentry를 받느라 대역폭을 나눠 쓰지 않게 합니다.
 * requestIdleCallback이 없는 브라우저(Safari 등)는 바로 다음 차례에 풉니다. 그 사이 오류는 위의 버퍼가 모읍니다.
 * load가 10초 안에 오지 않으면 그때 바로 받기 시작합니다.
 */

function afterFirstPaint(): Promise<void> {
  return new Promise((resolve) => {
    // 한가할 때(최대 3초 뒤)까지 기다리고, 지원하지 않으면 다음 차례에 푼다.
    const idle = () => ("requestIdleCallback" in window ? window.requestIdleCallback(() => resolve(), { timeout: 3000 }) : setTimeout(resolve, 0));
    // 이미 다 받았으면 바로 한가할 때를 기다린다.
    if (document.readyState === "complete") idle();
    // 아니면 load를 기다리되
    // 끝나지 않는 요청(스트림, 멈춘 이미지 등)이 load를 붙잡아도 10초가 지나면 바로 받기 시작합니다.
    // load가 먼저 오면 이 기한을 거두고 한가할 때를 기다립니다.
    else {
      const deadline = setTimeout(resolve, 10_000);
      const onLoad = () => {
        clearTimeout(deadline);
        idle();
      };
      window.addEventListener("load", onLoad, { once: true });
    }
  });
}
