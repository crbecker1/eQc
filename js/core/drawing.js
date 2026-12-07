import { WIDTH, PALM_REJECT_MS } from "./config.js";

/** A stroke is plain data: { tool, size, cap, color, pr (pressure-sensitive?), pts:[{x,y,p}] }. */
export function createStroke(tool, point, pointerType) {
  return { tool: tool.name, size: tool.size, cap: tool.cap, color: tool.color, pr: pointerType === "pen", pts: [point] };
}

export const strokeWidth = stroke => WIDTH[stroke.tool][stroke.size];

/** Apple Pencil: width scales with the average pressure of a segment's two end points. */
export const pressureWidth = (base, p0, p1) => base * (0.35 + 1.1 * ((p0 + p1) / 2));

/** Finger touches are ignored for a while after the pen was last seen, so a resting palm doesn't draw. */
export const shouldRejectTouch = (pointerType, now, lastPenAt) =>
  pointerType === "touch" && now - lastPenAt < PALM_REJECT_MS;

/** Map a pointer position to logical pad coordinates. `rect` is the canvas's bounding client rect. */
export const toPadPoint = (clientX, clientY, pressure, rect, W, H) => ({
  x: (clientX - rect.left) * W / rect.width,
  y: (clientY - rect.top) * H / rect.height,
  p: pressure || 0.5,
});

/** Stroke list with undo / redo. Starting a new stroke clears the redo stack. */
export class StrokeHistory {
  #strokes = []; #redo = [];
  get strokes() { return this.#strokes; }
  begin(stroke) { this.#strokes.push(stroke); this.#redo = []; return stroke; }
  undo() { if (!this.#strokes.length) return false; this.#redo.push(this.#strokes.pop()); return true; }
  redo() { if (!this.#redo.length) return false; this.#strokes.push(this.#redo.pop()); return true; }
  clear() { this.#strokes = []; this.#redo = []; }
}
