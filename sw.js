// UBO-PWA2 (2026-12-08): 자기 경로만 처리 · 화면(HTML)은 네트워크 우선(새 판 바로 반영, 끊기면 저장본) · 나머지는 자기 캐시 우선.
// 같은 주소(sangwonpark70-art.github.io) 아래 다른 도구·다른 판을 가로채지 않는다. 배포 때 VERSION만 올린다.
const PREFIX = "aml-calc-v84-";
const VERSION = "2026121001";
const CACHE = PREFIX + VERSION;
const SCOPE = new URL("./", self.location).pathname;          // 이 sw.js가 있는 폴더
const SKIP = ["v85-k3x9/", "agent/", "agent-pip-r8m2/"];                                           // 이 폴더 안이지만 다른 앱이 쓰는 하위 경로
const CORE = ["./", "./index.html", "./manifest.json", "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== self.location.origin || !u.pathname.startsWith(SCOPE)) return;
  const rest = u.pathname.slice(SCOPE.length);
  if (SKIP.some(p => rest.startsWith(p))) return;
  const isPage = r.mode === "navigate" || rest === "" || rest.endsWith(".html");
  if (isPage) {
    e.respondWith(fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); } return res; })
      .catch(() => caches.open(CACHE).then(c => c.match(r, { ignoreSearch: true }).then(m => m || c.match("./index.html")))));
    return;
  }
  e.respondWith(caches.open(CACHE).then(c => c.match(r).then(m => m || fetch(r))));
});
