import { $ } from "../dom.js";
import { PAD } from "../../core/config.js";
import { stitchLayout } from "../../core/geometry.js";
import { DPR } from "../canvas/render.js";

const SCALE = 0.52;      // on-screen size of the stitched drawing relative to its logical size

export function initReveal({ game, router }) {
  let finalCanvas = null;

  /** Stitch the three sections (overlapping by HINT px) into one tall PNG. */
  function stitch() {
    const { W, offset, fullHeight } = stitchLayout(PAD);
    const c = document.createElement("canvas");
    c.width = W * DPR; c.height = fullHeight * DPR;
    const g = c.getContext("2d");
    g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height);
    game.state.segs.forEach((seg, i) => g.drawImage(seg, 0, i * offset * DPR, W * DPR, PAD.H * DPR));
    return c;
  }

  router.register("s-reveal", {
    onEnter() {
      const { W, offset, fullHeight, panelHeights } = stitchLayout(PAD);
      finalCanvas = stitch();
      const url = finalCanvas.toDataURL("image/png");
      game.saveDrawing(url);

      const k = SCALE;
      $("#rev").className = "rev";
      $("#rev").innerHTML = panelHeights.map((h, i) =>
        `<div class="pn" style="width:${W * k}px;height:${h * k}px;background-image:url(${url});background-size:${W * k}px ${fullHeight * k}px;background-position:0 -${i * offset * k}px"></div>`).join("");
      $("#credits").innerHTML = game.credits().map(c => `${c.part}: ${c.player}`).join(" · ");
      requestAnimationFrame(() => requestAnimationFrame(() => $("#rev").classList.add("go")));
    },
  });

  $("#saveBtn").onclick = () => {
    finalCanvas.toBlob(b => {
      const a = document.createElement("a"); a.href = URL.createObjectURL(b);
      a.download = "eqc-drawing.png"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    });
  };
  $("#againBtn").onclick = () => router.go("s-theme");
}
