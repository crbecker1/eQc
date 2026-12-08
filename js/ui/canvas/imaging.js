import { PAD } from "../../core/config.js";
import { bottomStrip, stitchLayout } from "../../core/geometry.js";
import { DPR } from "./render.js";

/** Browser implementation of the image operations the local repository needs. */
export const canvasImaging = {
  /** Bottom edge (2 × HINT tall) of a finished section canvas. */
  strip(section) {
    const s = bottomStrip(2, PAD), c = document.createElement("canvas");
    c.width = s.w * DPR; c.height = s.h * DPR;
    c.getContext("2d").drawImage(section, 0, s.y * DPR, s.w * DPR, s.h * DPR, 0, 0, c.width, c.height);
    return c;
  },

  /** Stitch the three sections (overlapping by HINT px) into one tall PNG data URL. */
  stitch(sections) {
    const { W, offset, fullHeight } = stitchLayout(PAD);
    const c = document.createElement("canvas");
    c.width = W * DPR; c.height = fullHeight * DPR;
    const g = c.getContext("2d");
    g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height);
    sections.forEach((seg, i) => g.drawImage(seg, 0, i * offset * DPR, W * DPR, PAD.H * DPR));
    return c.toDataURL("image/png");
  },
};

/**
 * Draw the bottom `rows` of a strip (1 = the HINT-tall carry-over strip, 2 = the whole strip)
 * into a context at logical size. Works with any strip resolution, local canvas or fetched image.
 */
export function drawStrip(g, strip, rows, destW, destH) {
  const sh = strip.height * rows / 2;
  g.drawImage(strip, 0, strip.height - sh, strip.width, sh, 0, 0, destW, destH);
}
