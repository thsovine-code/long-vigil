/* Lets the installed game open without a connection.
   The page always comes from the network when there is one, so a new version arrives as it did before. The kept copy is only for when the network fails or is slow.
   version.txt and the score server are never touched here */
const CACHE = 'long-vigil',
  PAGE = new URL('./', self.registration.scope).href,
  PATIENCE = 4000; /* ms to wait for the network before opening the kept copy */

async function fetchPage() {
  const r = await fetch(PAGE, { cache: 'no-cache' });
  if (r.ok && !r.redirected) await (await caches.open(CACHE)).put(PAGE, r.clone());
  return r;
}
/* the fonts live on another site: keep its style sheet, and the latin letters it points to */
async function keepFonts() {
  const html = await (await caches.match(PAGE)).text(),
    href = html.match(/https:\/\/fonts\.googleapis\.com\/[^"]+/)?.[0].replace(/&amp;/g, '&');
  if (!href) return;
  const c = await caches.open(CACHE),
    r = await fetch(href);
  if (!r.ok) return;
  await c.put(href, r.clone());
  const files = [...(await r.text()).matchAll(/\/\* latin \*\/[^}]*?url\(([^)]+)\)/g)].map(m => m[1]);
  await c.addAll([...new Set(files)]);
}
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(
    fetchPage().then(r => {
      if (!r.ok) throw Error('no page');
      return keepFonts().catch(() => {});
    }),
  );
});
async function openPage(fresh) {
  const kept = await caches.match(PAGE);
  if (!kept) return fresh;
  const late = new Promise(ok => setTimeout(ok, PATIENCE, kept));
  return Promise.race([fresh.then(r => (r.ok ? r : kept)).catch(() => kept), late]);
}
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.mode === 'navigate') {
    if (u.origin + u.pathname !== PAGE && u.origin + u.pathname !== PAGE + 'index.html') return;
    const fresh = fetchPage();
    e.waitUntil(fresh.catch(() => {}));
    e.respondWith(openPage(fresh));
  } else if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))
    e.respondWith(caches.match(e.request.url).then(r => r || fetch(e.request)));
});
