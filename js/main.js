/**
 * eQc Draw — entry point. Loads the HTML partials, builds the game, wires each screen.
 *   core/  business logic (pure, no DOM)       ui/  rendering & input (DOM, canvas)
 */
import { createDraft } from "./core/draft.js";
import { createLocalRepository } from "./data/local-repository.js";
import { canvasImaging } from "./ui/canvas/imaging.js";
import { $, hydrateIcons, hydrateLogos } from "./ui/dom.js";
import { createRouter } from "./ui/router.js";
import { initStage } from "./ui/stage.js";
import { bindToastButtons } from "./ui/toast.js";
import { initNav } from "./ui/nav.js";
import { initLogin } from "./ui/screens/login.js";
import { initSplash } from "./ui/screens/splash.js";
import { initTheme } from "./ui/screens/theme.js";
import { initDraw } from "./ui/screens/draw.js";
import { initSend } from "./ui/screens/send.js";
import { initPass } from "./ui/screens/pass.js";
import { initReveal } from "./ui/screens/reveal.js";
import { initProfile } from "./ui/screens/profile.js";
import { initFriends } from "./ui/screens/friends.js";
import { initEqcs } from "./ui/screens/eqcs.js";

/** Screen partials in html/screens/, in stacking order. */
const SCREENS = ["login", "splash", "theme", "draw", "send", "pass", "reveal", "profile", "friends", "eqcs"];

async function loadMarkup() {
  const get = async url => { const r = await fetch(url); if (!r.ok) throw new Error(`${url}: ${r.status}`); return r.text(); };
  const [nav, ...screens] = await Promise.all([get("html/nav.html"), ...SCREENS.map(s => get(`html/screens/${s}.html`))]);
  $("#stage").insertAdjacentHTML("afterbegin", screens.join("\n") + nav);
}

async function boot() {
  initStage();
  await loadMarkup();
  hydrateIcons(); hydrateLogos(); bindToastButtons();

  // The UI talks only to `repo`. Swap in a remote implementation here (see docs/backend-design.md).
  const repo = createLocalRepository({ imaging: canvasImaging });
  const draft = createDraft();            // theme/time being chosen before a game exists
  const session = { gameId: null };       // the game currently being played
  const router = createRouter("s-login");
  const ctx = { repo, draft, session, router };

  initLogin(ctx); initSplash(ctx); initTheme(ctx); initSend(ctx); initPass(ctx);
  initReveal(ctx); initProfile(ctx); initFriends(ctx); initEqcs(ctx);
  const draw = initDraw(ctx);
  const nav = initNav(ctx);

  window.__eq = { repo, draft, session, game: repo.game, state: repo.game?.state, finishDraw: draw.finish, strokes: draw.strokes, openNav: nav.open };   // test/debug hook
}

/** Offline support + installability. Skipped on localhost so development always sees fresh files (add ?sw to test it). */
function registerServiceWorker() {
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
  if (!("serviceWorker" in navigator) || (local && !location.search.includes("sw"))) return;
  navigator.serviceWorker.register("sw.js").catch(err => console.warn("Service worker not registered:", err));
}

boot().then(registerServiceWorker).catch(err => {
  console.error(err);
  document.body.insertAdjacentHTML("beforeend",
    `<pre style="color:#fff;padding:24px;position:fixed;inset:0">eQc Draw failed to start.\n\n${err.message}\n\nServe this folder over HTTP (e.g. python3 -m http.server) — ES modules do not load from file://.</pre>`);
});
