/* eQc Draw service worker — makes the app installable and usable offline.
 *
 *  - App files are pre-cached on install, then served stale-while-revalidate:
 *    you get the cached copy instantly and the next load picks up updates.
 *  - Google Fonts (cross-origin) are cached the first time they load.
 *  - Bump VERSION to force every installed copy to drop its old cache.
 *  - PRECACHE must list every file under css/, html/, js/ (tests/pwa.test.mjs checks this).
 */
const VERSION = "v4";
const CACHE = `eqc-${VERSION}`;
const FONT_HOSTS = ["fonts.googleapis.com", "fonts.gstatic.com"];

const PRECACHE = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "assets/logo.svg",
  "assets/monster.svg",
  "assets/how-to-play.png",
  "assets/icons/icon-180.png",
  "assets/icons/icon-192.png",
  "assets/icons/icon-512.png",
  "css/base.css",
  "css/components/actions.css",
  "css/components/buttons.css",
  "css/components/friend-list.css",
  "css/components/header.css",
  "css/components/logo.css",
  "css/components/text.css",
  "css/components/theme-art.css",
  "css/components/toast.css",
  "css/main.css",
  "css/nav.css",
  "css/screens/draw.css",
  "css/screens/eqcs.css",
  "css/screens/friends.css",
  "css/screens/login.css",
  "css/screens/pass.css",
  "css/screens/profile.css",
  "css/screens/reveal.css",
  "css/screens/send.css",
  "css/screens/splash.css",
  "css/screens/theme.css",
  "css/tokens.css",
  "html/nav.html",
  "html/screens/draw.html",
  "html/screens/eqcs.html",
  "html/screens/friends.html",
  "html/screens/login.html",
  "html/screens/pass.html",
  "html/screens/profile.html",
  "html/screens/reveal.html",
  "html/screens/send.html",
  "html/screens/splash.html",
  "html/screens/theme.html",
  "js/core/config.js",
  "js/core/draft.js",
  "js/core/drawing.js",
  "js/core/friends.js",
  "js/core/gallery.js",
  "js/core/game.js",
  "js/core/geometry.js",
  "js/core/repository.js",
  "js/core/timer.js",
  "js/data/local-repository.js",
  "js/main.js",
  "js/ui/canvas/imaging.js",
  "js/ui/canvas/pad.js",
  "js/ui/canvas/render.js",
  "js/ui/dom.js",
  "js/ui/icons.js",
  "js/ui/nav.js",
  "js/ui/router.js",
  "js/ui/sample-figure.js",
  "js/ui/screens/draw.js",
  "js/ui/screens/eqcs.js",
  "js/ui/screens/friends-list.js",
  "js/ui/screens/friends.js",
  "js/ui/screens/login.js",
  "js/ui/screens/pass.js",
  "js/ui/screens/profile.js",
  "js/ui/screens/reveal.js",
  "js/ui/screens/send.js",
  "js/ui/screens/splash.js",
  "js/ui/screens/theme.js",
  "js/ui/stage.js",
  "js/ui/theme-art.js",
  "js/ui/toast.js"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("eqc-") && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  if (FONT_HOSTS.includes(url.hostname)) {                       // fonts: cache-first
    e.respondWith(caches.open(CACHE).then(async c => {
      const hit = await c.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok || res.type === "opaque") c.put(req, res.clone());
      return res;
    }));
    return;
  }

  if (url.origin !== location.origin) return;                    // everything else cross-origin: network

  e.respondWith(caches.open(CACHE).then(async c => {            // same-origin: stale-while-revalidate
    const hit = await c.match(req, { ignoreSearch: true });
    const net = fetch(req).then(res => { if (res.ok) c.put(req, res.clone()); return res; }).catch(() => null);
    return hit || (await net) || (req.mode === "navigate" ? c.match("index.html") : Response.error());
  }));
});
