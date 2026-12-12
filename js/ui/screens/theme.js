import { $, $$ } from "../dom.js";
import { PARTS, TIMES } from "../../core/config.js";
import { themeArt } from "../theme-art.js";

export function initTheme({ draft, repo, session, router }) {
  const render = () => {
    const t = draft.theme(), { state } = draft;
    $("#thCard").style.setProperty("--theme", t.color);
    $("#thCard").innerHTML = `<div class="art">${themeArt(t.name)}</div><h2>Exquisite<br>${t.name}</h2>
      <div class="pr">${PARTS.map((p, i) => `<div><b>${p}</b>· ${draft.detail(i)}</div>`).join("")}</div>
      <p class="pick">Choose a drawing time for each section + team member</p>
      <div class="times">${TIMES.map(([s, l]) => `<button class="pill${state.secs === s ? " sel" : ""}" data-secs="${s}">${l}</button>`).join("")}</div>`;
    $("#thDots").innerHTML = draft.themes.map((th, i) => `<i class="${i === state.theme ? "on" : ""}" style="--c:${th.color}"></i>`).join("");
  };

  $("#thCard").onclick = e => {
    const b = e.target.closest("[data-secs]"); if (!b) return;
    const secs = draft.toggleSeconds(+b.dataset.secs);
    $$("#thCard [data-secs]").forEach(x => x.classList.toggle("sel", +x.dataset.secs === secs));
  };
  $("#thPrev").onclick = () => { draft.prev(); render(); };
  $("#thNext").onclick = () => { draft.next(); render(); };
  $("#thGo").onclick = async () => {
    ({ gameId: session.gameId } = await repo.createGame(draft.toGameOptions()));
    router.go("s-draw");
  };

  router.register("s-theme", { onEnter: render });
}
