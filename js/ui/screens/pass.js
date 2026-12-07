import { $ } from "../dom.js";
import { ICONS } from "../icons.js";
import { PAD } from "../../core/config.js";
import { bottomStrip } from "../../core/geometry.js";
import { realEntries } from "../../core/gallery.js";
import { DPR } from "../canvas/render.js";

export function initPass({ game, router }) {
  $("#passGo").onclick = () => router.go("s-draw");

  router.register("s-pass", {
    onEnter() {
      const t = game.turn();
      $("#passChip").textContent = "pass the iPad";
      $("#passNotif").innerHTML = `<small>new eQ for ${t.player}</small><div>${t.previous} sent you a eQc<br>draw the ${t.part}</div>`;

      // The next player only sees the bottom two strips of the previous section.
      const s = bottomStrip(2), strip = document.createElement("canvas");
      strip.width = s.w; strip.height = s.h;
      strip.getContext("2d").drawImage(game.previousSegment(), 0, s.y * DPR, s.w * DPR, s.h * DPR, 0, 0, s.w, s.h);
      $("#passPeek").replaceChildren(strip);

      $("#passNote").textContent = `${t.player} only sees the bottom edge — the rest stays hidden until the reveal.`;
      $("#passGo").innerHTML = `START ${t.part.toUpperCase()}<i class="ic">${ICONS.arrow}</i>`;
      const real = realEntries(game.state.past);
      $("#ovals").innerHTML = `<i class="new"></i>` + Array.from({ length: 5 }, (_, i) =>
        `<i${real[i] ? ` style="background-image:url(${real[i].url})"` : ""}></i>`).join("");
    },
  });
}
