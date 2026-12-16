import { $, $$, selectOne } from "../dom.js";
import { PAD, PALETTE } from "../../core/config.js";
import { createCountdown, formatTime, isLowTime, timeFraction } from "../../core/timer.js";
import { createPad } from "../canvas/pad.js";
import { sizeCanvas, copyCanvas, DPR } from "../canvas/render.js";
import { drawStrip } from "../canvas/imaging.js";
import { themeArt, themeTitle } from "../theme-art.js";
import { toolCursor } from "../icons.js";

const TITLES = { head: "Head", body: "Body", legs: "Feet" };

export function initDraw({ repo, session, router }) {
  const cv = $("#drawCv"), hcv = $("#hintCv"), hctx = hcv.getContext("2d");
  const tool = { name: "pen", size: 1, cap: "butt", color: PALETTE[0] };
  const pad = createPad(cv, tool);
  let countdown = null, seconds = 0;

  /* ---- toolbar ---- */
  const selectTool = name => { tool.name = name; cv.style.cursor = toolCursor(name); $$("[data-tool]").forEach(b => b.classList.toggle("sel", b.dataset.tool === name)); };
  $$("[data-tool]").forEach(b => b.onclick = () => selectTool(b.dataset.tool));
  $$("[data-size]").forEach(b => b.onclick = () => { tool.size = +b.dataset.size; selectOne($$("[data-size]"), b); });
  $$("[data-cap]").forEach(b => b.onclick = () => { tool.cap = b.dataset.cap; selectOne($$("[data-cap]"), b); });
  $("#undoBtn").onclick = () => pad.undo();
  $("#clearBtn").onclick = () => pad.clear();
  addEventListener("keydown", e => {
    if (!$("#s-draw").classList.contains("on") || !(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== "z") return;
    e.preventDefault(); e.shiftKey ? pad.redo() : pad.undo();
  });

  const buildColors = () => {
    $("#colors").innerHTML = PALETTE.map((c, i) => `<button data-c="${c}" style="background:${c}" class="${i === 0 ? "sel" : ""}" aria-label="${c}"></button>`).join("");
    tool.color = PALETTE[0];
  };
  $("#colors").onclick = e => {
    const b = e.target.closest("button"); if (!b) return;
    tool.color = b.dataset.c; selectOne($$("#colors button"), b);
    if (tool.name === "eraser") selectTool("pen");
  };

  /* ---- timer ---- */
  const tick = left => {
    const el = $("#drTimer");
    el.textContent = formatTime(left);
    el.classList.toggle("low", isLowTime(left));
    $("#tbar").classList.toggle("low", isLowTime(left));
    $("#tfill").style.transform = `scaleX(${timeFraction(left, seconds)})`;
  };

  /* ---- finishing a turn ---- */
  async function finish() {
    countdown?.stop();
    const { next } = await repo.submitSection(session.gameId, copyCanvas(cv));
    router.go({ send: "s-send", pass: "s-pass", reveal: "s-reveal" }[next]);
  }
  $("#drDone").onclick = finish;

  /* ---- abandoning the game ---- */
  $("#drQuit").onclick = async () => {
    if (!confirm("Quit this drawing? The whole game will be discarded.")) return;
    countdown?.stop();
    await repo.quitGame(session.gameId);
    session.gameId = null;
    router.go("s-theme");
  };

  /* ---- entering the screen: set up this turn ---- */
  async function start() {
    const t = await repo.getTurn(session.gameId), name = t.theme;
    seconds = t.seconds;
    [cv, hcv].forEach(c => sizeCanvas(c, PAD.W, PAD.H, DPR));
    pad.reset(); buildColors(); selectTool("pen");

    $("#drPhase").textContent = `${TITLES[t.part]} ${t.number}/3`;
    $("#drArt").innerHTML = themeArt(name); $("#drThName").innerHTML = themeTitle(name);
    $("#drPrompt").innerHTML = `${t.player}, draw ${t.line}.` +
      (t.isLast ? `<br>Finish the creature — this is the last piece.` : `<br>Let some lines run to the dashed edge so the next player can continue.`);
    $("#gTop").style.display = t.isFirst ? "none" : "block";
    if (!t.isFirst) $("#gTopT").textContent = `↑ ${t.previous}'s lines — carry them on`;
    $("#gBot").style.display = t.isLast ? "none" : "block";

    hctx.clearRect(0, 0, PAD.W, PAD.H);
    if (!t.isFirst) {          // carry-over strip: bottom of the previous section, shown faded at the top
      drawStrip(hctx, t.strip, 1, PAD.W, PAD.HINT);
    }
    countdown?.stop();
    countdown = createCountdown(seconds, { onTick: tick, onDone: finish });
  }

  router.register("s-draw", { onEnter: start, onLeave: () => countdown?.stop() });
  return { finish, strokes: () => pad.history.strokes };
}
