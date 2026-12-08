import { $ } from "../dom.js";
import { PAD } from "../../core/config.js";
import { stitchLayout } from "../../core/geometry.js";

const SCALE = 0.52;      // on-screen size of the stitched drawing relative to its logical size

export function initReveal({ repo, session, router }) {
  let finalUrl = null;

  router.register("s-reveal", {
    async onEnter() {
      const { url, credits } = await repo.getReveal(session.gameId);
      finalUrl = url;
      const { W, offset, fullHeight, panelHeights } = stitchLayout(PAD), k = SCALE;
      $("#rev").className = "rev";
      $("#rev").innerHTML = panelHeights.map((h, i) =>
        `<div class="pn" style="width:${W * k}px;height:${h * k}px;background-image:url(${url});background-size:${W * k}px ${fullHeight * k}px;background-position:0 -${i * offset * k}px"></div>`).join("");
      $("#credits").innerHTML = credits.map(c => `${c.part}: ${c.player}`).join(" · ");
      requestAnimationFrame(() => requestAnimationFrame(() => $("#rev").classList.add("go")));
    },
  });

  $("#saveBtn").onclick = async () => {
    const blob = await (await fetch(finalUrl)).blob();
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
    a.download = "eqc-drawing.png"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  $("#againBtn").onclick = () => router.go("s-theme");
}
