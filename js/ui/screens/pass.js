import { $ } from "../dom.js";
import { ICONS } from "../icons.js";
import { PAD } from "../../core/config.js";
import { drawStrip } from "../canvas/imaging.js";

export function initPass({ repo, session, router }) {
  $("#passGo").onclick = () => router.go("s-draw");

  router.register("s-pass", {
    async onEnter() {
      const [t, games] = await Promise.all([repo.getTurn(session.gameId), repo.listMyGames()]);
      const done = games.filter(g => g.url);              // finished drawings only; a game still being drawn has no image
      $("#passChip").textContent = "pass the iPad";
      $("#passNotif").innerHTML = `<small>new eQ for ${t.player}${t.sentOn ? ` · sent ${t.sentOn}` : ""}</small><div>${t.previous} sent you a eQc<br>draw the ${t.part}</div>`;

      // The next player only sees the bottom edge of the previous section — the strip is all the repository gives us.
      const strip = document.createElement("canvas");
      strip.width = PAD.W; strip.height = PAD.HINT * 2;
      drawStrip(strip.getContext("2d"), t.strip, 2, strip.width, strip.height);
      $("#passPeek").replaceChildren(strip);

      $("#passNote").textContent = `${t.player} only sees the bottom edge — the rest stays hidden until the reveal.`;
      $("#passGo").innerHTML = `START ${t.part.toUpperCase()}<i class="ic">${ICONS.arrow}</i>`;
      $("#ovals").innerHTML = `<i class="new"></i>` + Array.from({ length: 5 }, (_, i) =>
        `<i${done[i] ? ` style="background-image:url(${done[i].url})"` : ""}></i>`).join("");
    },
  });
}
