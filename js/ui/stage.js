import { $ } from "./dom.js";

const STAGE_W = 834, STAGE_H = 1194;      // iPad portrait

/** Scale the fixed-size stage to fit the window, and keep it fitted on resize. */
export function initStage() {
  const stage = $("#stage");
  const fit = () => {
    const k = Math.min(innerWidth / STAGE_W, innerHeight / STAGE_H);
    stage.style.transform = `translate(-50%,-50%) scale(${k})`;
  };
  addEventListener("resize", fit);
  fit();
}
