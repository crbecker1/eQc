import { PAD } from "./config.js";

/**
 * Each section overlaps the next by HINT px, so the stitched drawing is
 * H + 2·(H − HINT) tall and each section starts (H − HINT) px below the last.
 */
export function stitchLayout({ W, H, HINT } = PAD) {
  const offset = H - HINT;
  return { W, offset, fullHeight: H + 2 * offset, panelHeights: [offset, offset, H] };
}

/** Source rectangle (in logical px) of the bottom `rows × HINT` px of a finished section. */
export const bottomStrip = (rows = 1, { W, H, HINT } = PAD) => ({ x: 0, y: H - HINT * rows, w: W, h: HINT * rows });
