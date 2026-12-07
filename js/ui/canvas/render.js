import { strokeWidth, pressureWidth } from "../../core/drawing.js";

/** Size a canvas to its logical size × device-pixel-ratio, and make drawing use logical units. */
export function sizeCanvas(canvas, W, H, dpr) {
  canvas.width = W * dpr; canvas.height = H * dpr;
  canvas.getContext("2d").setTransform(dpr, 0, 0, dpr, 0, 0);
}

/** Snapshot a canvas (used to freeze a finished section). */
export function copyCanvas(src) {
  const c = document.createElement("canvas");
  c.width = src.width; c.height = src.height;
  c.getContext("2d").drawImage(src, 0, 0);
  return c;
}

/** Paint one stroke (see core/drawing.js for its shape) onto a 2D context. */
export function drawStroke(g, s) {
  g.save();
  g.globalCompositeOperation = s.tool === "eraser" ? "destination-out" : "source-over";
  g.strokeStyle = g.fillStyle = s.color;
  g.lineWidth = strokeWidth(s);
  g.lineCap = s.cap; g.lineJoin = "round";
  if (s.tool === "marker") g.globalAlpha = .8;
  const p = s.pts;

  if (s.pr && p.length > 1 && s.tool !== "eraser") {      // Apple Pencil: pressure-sensitive width
    g.lineCap = "round";
    for (let i = 1; i < p.length; i++) {
      g.lineWidth = pressureWidth(strokeWidth(s), p[i - 1].p, p[i].p);
      g.beginPath(); g.moveTo(p[i - 1].x, p[i - 1].y); g.lineTo(p[i].x, p[i].y); g.stroke();
    }
  } else if (p.length === 1) {                              // a single tap = a dot
    g.beginPath();
    if (s.cap === "butt") g.rect(p[0].x - g.lineWidth / 2, p[0].y - g.lineWidth / 2, g.lineWidth, g.lineWidth);
    else g.arc(p[0].x, p[0].y, g.lineWidth / 2, 0, 7);
    g.fill();
  } else {                                                  // smoothed polyline
    g.beginPath(); g.moveTo(p[0].x, p[0].y);
    for (let i = 1; i < p.length - 1; i++) {
      g.quadraticCurveTo(p[i].x, p[i].y, (p[i].x + p[i + 1].x) / 2, (p[i].y + p[i + 1].y) / 2);
    }
    g.lineTo(p[p.length - 1].x, p[p.length - 1].y); g.stroke();
  }
  g.restore();
}

/** Device pixel ratio, capped at 2 to keep canvases small. */
export const DPR = Math.min(window.devicePixelRatio || 1, 2);
