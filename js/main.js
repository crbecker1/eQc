/**
 * eQc Draw — entry point. Loads the HTML partials, builds the game, wires each screen.
 *   core/  business logic (pure, no DOM)       ui/  rendering & input (DOM, canvas)
 */
import { createGame } from "./core/game.js";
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

  const game = createGame();
  const router = createRouter("s-login");
  const ctx = { game, router };

  initLogin(ctx); initSplash(ctx); initTheme(ctx); initSend(ctx); initPass(ctx);
  initReveal(ctx); initProfile(ctx); initFriends(ctx); initEqcs(ctx);
  const draw = initDraw(ctx);
  const nav = initNav(ctx);

  window.__eq = { state: game.state, game, finishDraw: draw.finish, strokes: draw.strokes, openNav: nav.open };   // test/debug hook
}

boot().catch(err => {
  console.error(err);
  document.body.insertAdjacentHTML("beforeend",
    `<pre style="color:#fff;padding:24px;position:fixed;inset:0">eQc Draw failed to start.\n\n${err.message}\n\nServe this folder over HTTP (e.g. python3 -m http.server) — ES modules do not load from file://.</pre>`);
});
