import { $, $$ } from "../dom.js";
import { PARTS, TIMES } from "../../core/config.js";
import { themeArt } from "../theme-art.js";

export function initTheme({ game, router }) {
  const render = () => {
    const t = game.theme(), { state } = game;
    $("#thCard").innerHTML = `<div class="art">${themeArt(t.name)}</div><h2>Exquisite<br>${t.name}</h2>
      <div class="pr">${PARTS.map((p, i) => `<div><b>${p}</b>· ${game.detail(i)}</div>`).join("")}</div>
      <p class="pick">Choose a drawing time for each section</p>
      <div class="times">${TIMES.map(([s, l]) => `<button class="pill${state.secs === s ? " sel" : ""}" data-secs="${s}">${l}</button>`).join("")}</div>`;
    $("#thDots").innerHTML = game.themes.map((_, i) => `<i class="${i === state.theme ? "on" : ""}"></i>`).join("");
  };

  $("#thCard").onclick = e => {
    const b = e.target.closest("[data-secs]"); if (!b) return;
    const secs = game.toggleSeconds(+b.dataset.secs);
    $$("#thCard [data-secs]").forEach(x => x.classList.toggle("sel", +x.dataset.secs === secs));
  };
  $("#thPrev").onclick = () => { game.prevTheme(); render(); };
  $("#thNext").onclick = () => { game.nextTheme(); render(); };
  $("#thGo").onclick = () => { game.startGame(); router.go("s-draw"); };

  router.register("s-theme", { onEnter: render });
}
