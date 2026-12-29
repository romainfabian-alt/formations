/* Ouvre la page sans Internet : la version en ligne d'abord (3 s au plus), sinon la dernière gardée.
   Ne touche qu'à son propre cache : d'autres applis partagent la même adresse. */
const CACHE = "formations-web", PAGE = new URL("./", location).href, FICHIERS = [PAGE, new URL("icone-180.png", location).href];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS.map(f => new Request(f, {cache: "reload"}))))); });
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const u = e.request.url.split(/[?#]/)[0].replace(/index\.html$/, "");
  if (e.request.method !== "GET" || !FICHIERS.includes(u)) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), gardee = await c.match(u);
    const enLigne = fetch(u, {cache: "no-cache"}).then(r => { if (r.ok) c.put(u, r.clone()); return r; });
    if (!gardee) return enLigne;
    enLigne.catch(() => {});
    return Promise.race([enLigne.then(r => r.ok ? r : gardee, () => gardee), new Promise(f => setTimeout(f, 3000, gardee))]);
  })());
});
