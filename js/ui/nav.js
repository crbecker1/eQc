import { $, $$ } from "./dom.js";
import { eqcList } from "./screens/eqcs.js";

/** Screens that belong to the "eQc Draw" nav item (the whole game flow). */
const GAME_SCREENS = ["s-splash", "s-theme", "s-draw", "s-send", "s-pass", "s-reveal"];

export function initNav({ repo, router }) {
  const nav = $("#nav");

  async function open() {
    $("#navFriends").textContent = (await repo.listFriends()).length;
    $("#navEqcs").textContent = (await eqcList(repo)).length;
    $$("[data-nav]").forEach(b => b.classList.toggle("on",
      b.dataset.nav === router.current || (b.dataset.nav === "s-splash" && GAME_SCREENS.includes(router.current))));
    nav.classList.add("open"); nav.setAttribute("aria-hidden", "false");
  }
  const close = () => { nav.classList.remove("open"); nav.setAttribute("aria-hidden", "true"); };

  $$("[data-menu]").forEach(b => b.onclick = open);
  $("#navX").onclick = close; $("#navScrim").onclick = close;
  $$("[data-nav]").forEach(b => b.onclick = () => { close(); router.go(b.dataset.nav); });
  return { open, close };
}
