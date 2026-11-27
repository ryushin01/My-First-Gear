// 재방문 오프라인용 서비스 워커(@mfg/hooks의 useServiceWorker가 등록, 프로덕션 빌드에서만).
// - 화면(HTML): 네트워크를 먼저 쓰고 받은 화면을 기기에 담아 둔다. 인터넷이 끊기면 담아 둔 화면, 없으면 오프라인 안내 화면을 보여 준다.
// - 정적 파일(/_next/static, 글꼴, 그림): 담아 둔 것을 먼저 쓰고(이름에 해시가 있어 바뀌지 않음), 그 밖의 같은 사이트 GET 파일은 담아 둔 것을 보여 주며 새로 받아 둔다.
// - 서버 액션·API·화면 전환용 RSC 요청과 다른 사이트 요청은 건드리지 않는다(끊기면 화면이 다시 불러오며 위의 화면 캐시를 쓴다).
const VERSION = "v1";
const PAGES = `mfg-admin-pages-${VERSION}`;
const ASSETS = `mfg-admin-assets-${VERSION}`;
const MAX_PAGES = 60;
const MAX_ASSETS = 400;
const TITLE = "오프라인 · My First Gear 어드민";
const STYLE =
  "body{margin:0;min-height:100dvh;display:grid;place-items:center;background:#fff;color:#005a8e;font-family:system-ui,sans-serif;line-height:1.6}" +
  "main{max-width:32rem;padding:2rem}h1{font-size:1.75rem;margin:0 0 1rem}" +
  "a{display:inline-flex;min-height:44px;align-items:center;padding:0 1.25rem;border:1px solid #005a8e;color:#005a8e}" +
  "a:focus-visible{outline:2px solid #005a8e;outline-offset:3px}";

const OFFLINE_HTML = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${TITLE}</title><style>${STYLE}</style></head><body><main>
<h1>인터넷에 연결되어 있지 않습니다</h1>
<p>이 화면은 아직 이 기기에 저장되지 않아 열 수 없습니다. 연결되면 다시 시도해 주세요. 한 번 본 화면은 인터넷 없이도 열립니다.</p>
<p><a href="/">홈으로</a></p>
</main></body></html>`;

self.addEventListener("install", (event) => {
  // 오프라인 안내 화면의 "홈으로"가 열리도록 로그인 화면을 미리 담아 둔다(홈은 로그인해야 열려 처음 볼 때 담는다).
  event.waitUntil(
    caches
      .open(PAGES)
      .then((cache) => cache.add("/login"))
      .catch(() => {})
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) if (key !== PAGES && key !== ASSETS) await caches.delete(key);
      await self.clients.claim();
    })(),
  );
});

async function trim(cacheName, max) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  for (const key of keys.slice(0, Math.max(0, keys.length - max))) await cache.delete(key);
}

async function page(request) {
  try {
    const response = await fetch(request);
    // 로그인 화면으로 돌려보낸 응답(리다이렉트)이나 오류는 그 주소의 화면으로 담지 않는다.
    if (response.ok && !response.redirected) {
      const copy = response.clone();
      caches
        .open(PAGES)
        .then((cache) => cache.put(request, copy))
        .then(() => trim(PAGES, MAX_PAGES))
        .catch(() => {});
    }
    return response;
  } catch {
    const cached = await caches.match(request, { cacheName: PAGES, ignoreVary: true });
    return cached ?? new Response(OFFLINE_HTML, { status: 503, headers: { "content-type": "text/html; charset=utf-8" } });
  }
}

async function asset(request, event, { immutable }) {
  const cache = await caches.open(ASSETS);
  const cached = await cache.match(request);
  if (cached && immutable) return cached;
  const fresh = fetch(request)
    .then((response) => {
      if (response.ok) {
        cache
          .put(request, response.clone())
          .then(() => trim(ASSETS, MAX_ASSETS))
          .catch(() => {});
      }
      return response;
    })
    .catch(() => cached ?? Response.error());
  if (cached) {
    event.waitUntil(fresh.then(() => undefined));
    return cached;
  }
  return fresh;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (request.mode === "navigate") {
    event.respondWith(page(request));
    return;
  }
  const isRsc = request.headers.has("rsc") || url.searchParams.has("_rsc");
  if (isRsc || url.pathname.startsWith("/api/") || url.pathname === "/sw.js") return;
  event.respondWith(asset(request, event, { immutable: url.pathname.startsWith("/_next/static/") }));
});
