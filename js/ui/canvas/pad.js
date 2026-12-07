import { PAD } from "../../core/config.js";
import { StrokeHistory, createStroke, shouldRejectTouch, toPadPoint } from "../../core/drawing.js";
import { drawStroke } from "./render.js";

/**
 * Wires pointer input on a canvas to a StrokeHistory and repaints it.
 * `tool` is a live object ({name,size,cap,color}) read at the start of each stroke.
 */
export function createPad(canvas, tool) {
  const ctx = canvas.getContext("2d");
  const history = new StrokeHistory();
  let current = null, lastPenAt = 0;

  const redraw = () => { ctx.clearRect(0, 0, PAD.W, PAD.H); history.strokes.forEach(s => drawStroke(ctx, s)); };
  const point = e => toPadPoint(e.clientX, e.clientY, e.pressure, canvas.getBoundingClientRect(), PAD.W, PAD.H);

  canvas.addEventListener("pointerdown", e => {
    e.preventDefault();
    if (e.pointerType === "pen") lastPenAt = Date.now();
    else if (shouldRejectTouch(e.pointerType, Date.now(), lastPenAt)) return;
    canvas.setPointerCapture(e.pointerId);
    current = history.begin(createStroke(tool, point(e), e.pointerType));
    redraw();
  });
  canvas.addEventListener("pointermove", e => {
    if (!current) return;
    e.preventDefault();
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
    (evs.length ? evs : [e]).forEach(ev => current.pts.push(point(ev)));
    redraw();
  });
  const end = () => { current = null; };
  canvas.addEventListener("pointerup", end);
  canvas.addEventListener("pointercancel", end);
  canvas.addEventListener("contextmenu", e => e.preventDefault());

  return {
    history, redraw,
    undo() { if (history.undo()) redraw(); },
    redo() { if (history.redo()) redraw(); },
    clear() { history.clear(); redraw(); },
    reset() { history.clear(); current = null; },
  };
}
