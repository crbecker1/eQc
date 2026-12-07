/** A seeded stick figure so My eQc's isn't empty before anything is drawn (matches the Figma mock). */
let cached = null;
export function sampleFigureURL() {
  if (cached) return cached;
  const c = document.createElement("canvas"); c.width = 190; c.height = 260;
  const g = c.getContext("2d");
  g.lineWidth = 1.2; g.lineCap = "round";
  const line = (col, ...pts) => { g.strokeStyle = col; g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.stroke(); };
  const oval = (col, x, y, rx, ry) => { g.strokeStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.stroke(); };
  oval("#1a1a1a", 95, 38, 26, 24); oval("#2a7de1", 85, 33, 6, 6); oval("#e5322d", 106, 33, 6, 6);
  g.strokeStyle = "#e5322d"; g.beginPath(); g.arc(95, 40, 9, .2 * Math.PI, .8 * Math.PI); g.stroke();
  line("#e5322d", 89, 62, 89, 76); line("#e5322d", 101, 62, 101, 76);
  oval("#3fae49", 95, 108, 20, 30); line("#3fae49", 75, 90, 56, 112); line("#3fae49", 115, 90, 134, 112);
  line("#3fae49", 88, 138, 88, 190); line("#3fae49", 102, 138, 102, 190);
  g.strokeStyle = "#8e44c9"; g.beginPath(); g.moveTo(88, 190); g.quadraticCurveTo(90, 232, 80, 244); g.moveTo(102, 190); g.quadraticCurveTo(100, 232, 110, 244); g.stroke();
  line("#8e44c9", 70, 244, 92, 244); line("#8e44c9", 100, 244, 122, 244);
  return (cached = c.toDataURL("image/png"));
}
