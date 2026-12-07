// 쇼핑몰 서비스 워커(재방문 오프라인용). 브라우저가 별도 스레드에서 돌리는 일반 JS 파일이라 번들·타입 검사를 거치지 않는다.
/**
 * 재방문 오프라인용 서비스 워커(@mfg/hooks의 useServiceWorker가 등록, 프로덕션 빌드에서만).
 * - 화면(HTML): 네트워크를 먼저 쓰고 받은 화면을 기기에 담아 둔다. 인터넷이 끊기면 담아 둔 화면, 없으면 오프라인 안내 화면을 보여 준다.
 * - 정적 파일(/_next/static, 글꼴, 그림): 담아 둔 것을 먼저 쓰고(이름에 해시가 있어 바뀌지 않음), 그 밖의 같은 사이트 GET 파일은 담아 둔 것을 보여 주며 새로 받아 둔다.
 * - 서버 액션·API·화면 전환용 RSC 요청과 다른 사이트 요청은 건드리지 않는다(끊기면 화면이 다시 불러오며 위의 화면 캐시를 쓴다).
 * 캐시를 바꿔야 할 때 올리는 버전
 */
const VERSION = "v1";
/** 화면(HTML) 캐시 이름 */
const PAGES = `mfg-shop-pages-${VERSION}`;
/** 정적 파일 캐시 이름 */
const ASSETS = `mfg-shop-assets-${VERSION}`;
/** 화면 캐시에 담아 둘 최대 개수(넘으면 오래된 것부터 지움) */
const MAX_PAGES = 60;
/** 정적 파일 캐시의 최대 개수 */
const MAX_ASSETS = 400;
/** 오프라인 안내 화면의 제목 */
const TITLE = "오프라인 · My First Gear";
/** 오프라인 안내 화면의 스타일(어두운 바탕, 초점 표시, 44px 버튼) */
const STYLE =
  "body{margin:0;min-height:100dvh;display:grid;place-items:center;background:#050505;color:#f5f5f2;font-family:system-ui,sans-serif;line-height:1.6}" +
  "main{max-width:32rem;padding:2rem}h1{font-size:1.75rem;margin:0 0 1rem}" +
  "a{display:inline-flex;min-height:44px;align-items:center;padding:0 1.25rem;border:1px solid #f5f5f2;color:#f5f5f2}" +
  "a:focus-visible{outline:2px solid #ff3131;outline-offset:3px}";

/** 담아 둔 화면이 없을 때 보여 주는 오프라인 안내 화면(HTML 글자 하나로 만든다). */
const OFFLINE_HTML = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${TITLE}</title><style>${STYLE}</style></head><body><main>
<h1>인터넷에 연결되어 있지 않습니다</h1>
<p>이 화면은 아직 이 기기에 저장되지 않아 열 수 없습니다. 연결되면 다시 시도해 주세요. 한 번 본 화면은 인터넷 없이도 열립니다.</p>
<p><a href="/">홈으로</a></p>
</main></body></html>`;

// 설치할 때
// 오프라인 안내 화면의 "홈으로"가 열리도록 홈 화면을 미리 담아 둔다.
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(PAGES)
      .then((cache) => cache.add("/"))
      // 담기에 실패해도 설치는 계속한다.
      .catch(() => {})
      // 바로 활성화한다.
      .then(() => self.skipWaiting()),
  );
});

// 활성화할 때
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      // 현재 버전이 아닌 옛 캐시는 지운다.
      for (const key of await caches.keys()) if (key !== PAGES && key !== ASSETS) await caches.delete(key);
      // 열려 있는 화면도 이 워커가 바로 맡는다.
      await self.clients.claim();
    })(),
  );
});

/** 캐시에서 오래된 항목을 지워 최대 개수를 지킨다. */
async function trim(cacheName, max) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  for (const key of keys.slice(0, Math.max(0, keys.length - max))) await cache.delete(key);
}

/** 화면(HTML) 요청: 네트워크를 먼저 쓴다. */
async function page(request) {
  try {
    // 먼저 네트워크로 받는다.
    // 로그인 화면으로 돌려보낸 응답(리다이렉트)이나 오류는 그 주소의 화면으로 담지 않는다.
    const response = await fetch(request);
    if (response.ok && !response.redirected) {
      // 받은 응답을 복사해 캐시에 담고(응답은 한 번만 읽을 수 있다) 개수를 정리한다. 담기에 실패해도 화면은 그대로 보인다.
      const copy = response.clone();
      caches
        .open(PAGES)
        .then((cache) => cache.put(request, copy))
        .then(() => trim(PAGES, MAX_PAGES))
        .catch(() => {});
    }
    return response;
    // 인터넷이 끊겼으면
  } catch {
    // 담아 둔 화면을 쓰고
    const cached = await caches.match(request, { cacheName: PAGES, ignoreVary: true });
    // 없으면 오프라인 안내 화면을 503으로 보여 준다.
    return cached ?? new Response(OFFLINE_HTML, { status: 503, headers: { "content-type": "text/html; charset=utf-8" } });
  }
}

/** 정적 파일 요청. immutable이면 담아 둔 것을 그대로 쓴다(이름에 해시가 있어 바뀌지 않음). */
async function asset(request, event, { immutable }) {
  const cache = await caches.open(ASSETS);
  const cached = await cache.match(request);
  // 바뀌지 않는 파일은 담아 둔 것이 있으면 바로 돌려준다.
  if (cached && immutable) return cached;
  // 그 밖의 파일은 새로 받아 오되
  const fresh = fetch(request)
    .then((response) => {
      // 성공한 응답은 캐시에 담아 두고
      if (response.ok) {
        cache
          .put(request, response.clone())
          .then(() => trim(ASSETS, MAX_ASSETS))
          .catch(() => {});
      }
      return response;
    })
    // 못 받으면 담아 둔 것을, 그것도 없으면 오류 응답을 쓴다.
    .catch(() => cached ?? Response.error());
  // 담아 둔 것이 있으면 먼저 보여 주고 뒤에서 새로 받아 둔다(워커가 끝나기 전에 마치도록 waitUntil).
  if (cached) {
    event.waitUntil(fresh.then(() => undefined));
    return cached;
  }
  return fresh;
}

// 모든 요청을 가로챈다.
self.addEventListener("fetch", (event) => {
  const { request } = event;
  // GET이 아니면(저장·변경) 건드리지 않는다.
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  // 다른 사이트 요청도 건드리지 않는다.
  if (url.origin !== self.location.origin) return;
  // 화면 이동 요청은 화면 방식으로 처리한다.
  if (request.mode === "navigate") {
    event.respondWith(page(request));
    return;
  }
  // 화면 전환용 RSC 요청
  const isRsc = request.headers.has("rsc") || url.searchParams.has("_rsc");
  // RSC·API·서비스 워커 자신은 건드리지 않는다.
  if (isRsc || url.pathname.startsWith("/api/") || url.pathname === "/sw.js") return;
  // 나머지 같은 사이트 파일은 정적 파일 방식으로 처리한다.
  event.respondWith(asset(request, event, { immutable: url.pathname.startsWith("/_next/static/") }));
});
