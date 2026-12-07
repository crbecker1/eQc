// Unit tests for js/core — pure logic, no browser needed.  Run: npm test   (or: node --test tests/)
import { test } from "node:test";
import assert from "node:assert/strict";

import { createGame } from "../js/core/game.js";
import { normalizeFriendName } from "../js/core/friends.js";
import { formatTime, isLowTime, timeFraction, createCountdown } from "../js/core/timer.js";
import { StrokeHistory, createStroke, strokeWidth, shouldRejectTouch, toPadPoint, pressureWidth } from "../js/core/drawing.js";
import { stitchLayout, bottomStrip } from "../js/core/geometry.js";
import { buildGallery, realEntries } from "../js/core/gallery.js";
import { DEFAULT_SECONDS, PAD } from "../js/core/config.js";

/* ---------- friends ---------- */
test("normalizeFriendName: trims, capitalises, truncates, strips email domain", () => {
  assert.equal(normalizeFriendName("  joe "), "Joe");
  assert.equal(normalizeFriendName("sam@example.com"), "Sam");
  assert.equal(normalizeFriendName("averyveryverylongname"), "Averyveryveryl");  // capped at 14 chars
  assert.equal(normalizeFriendName("   "), "");
  assert.equal(normalizeFriendName(undefined), "");
});

/* ---------- timer ---------- */
test("formatTime / isLowTime / timeFraction", () => {
  assert.equal(formatTime(90), "1:30");
  assert.equal(formatTime(180), "3:00");
  assert.equal(formatTime(5), "0:05");
  assert.equal(isLowTime(10), true);
  assert.equal(isLowTime(11), false);
  assert.equal(timeFraction(45, 90), 0.5);
  assert.equal(timeFraction(-1, 90), 0);
  assert.equal(timeFraction(5, 0), 0);
});

test("createCountdown ticks once a second and finishes once", t => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const ticks = []; let done = 0;
  createCountdown(3, { onTick: l => ticks.push(l), onDone: () => done++ });
  for (let i = 0; i < 5; i++) t.mock.timers.tick(1000);
  assert.deepEqual(ticks, [3, 2, 1, 0]);
  assert.equal(done, 1);
});

test("createCountdown.stop prevents further ticks", t => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const ticks = [];
  const c = createCountdown(10, { onTick: l => ticks.push(l) });
  t.mock.timers.tick(1000); t.mock.timers.tick(1000); c.stop(); for (let i = 0; i < 5; i++) t.mock.timers.tick(1000);
  assert.deepEqual(ticks, [10, 9, 8]);
});

/* ---------- drawing ---------- */
test("StrokeHistory: undo, redo, and new strokes clear redo", () => {
  const h = new StrokeHistory();
  const a = { id: "a" }, b = { id: "b" }, c = { id: "c" };
  h.begin(a); h.begin(b);
  assert.equal(h.undo(), true);
  assert.deepEqual(h.strokes, [a]);
  assert.equal(h.redo(), true);
  assert.deepEqual(h.strokes, [a, b]);
  h.undo(); h.begin(c);                       // drawing after an undo drops the redo stack
  assert.equal(h.redo(), false);
  assert.deepEqual(h.strokes, [a, c]);
  h.clear();
  assert.deepEqual(h.strokes, []);
  assert.equal(h.undo(), false);
});

test("createStroke copies the tool and flags pen strokes as pressure-sensitive", () => {
  const tool = { name: "marker", size: 1, cap: "round", color: "#fff" };
  const s = createStroke(tool, { x: 1, y: 2, p: 0.5 }, "pen");
  assert.deepEqual({ ...s, pts: undefined }, { tool: "marker", size: 1, cap: "round", color: "#fff", pr: true, pts: undefined });
  assert.equal(createStroke(tool, { x: 0, y: 0, p: 0.5 }, "mouse").pr, false);
  assert.equal(strokeWidth(s), 16);          // marker, large
});

test("palm rejection only blocks touch shortly after the pen", () => {
  assert.equal(shouldRejectTouch("touch", 1000, 0), true);
  assert.equal(shouldRejectTouch("touch", 10000, 0), false);
  assert.equal(shouldRejectTouch("pen", 1000, 0), false);
  assert.equal(shouldRejectTouch("mouse", 1000, 0), false);
});

test("toPadPoint maps client coords to the logical pad and defaults pressure", () => {
  const rect = { left: 100, top: 50, width: 380, height: 250 };           // pad shown at half size
  assert.deepEqual(toPadPoint(290, 175, 0, rect, PAD.W, PAD.H), { x: 380, y: 250, p: 0.5 });
  assert.equal(toPadPoint(0, 0, 0.8, rect, PAD.W, PAD.H).p, 0.8);
  assert.ok(pressureWidth(10, 1, 1) > pressureWidth(10, 0, 0));
});

/* ---------- geometry ---------- */
test("stitchLayout: sections overlap by HINT", () => {
  const l = stitchLayout({ W: 760, H: 500, HINT: 56 });
  assert.equal(l.offset, 444);
  assert.equal(l.fullHeight, 500 + 2 * 444);
  assert.deepEqual(l.panelHeights, [444, 444, 500]);
  assert.equal(l.panelHeights.reduce((a, b) => a + b), l.fullHeight);
});

test("bottomStrip returns the last N hint-strips", () => {
  assert.deepEqual(bottomStrip(1), { x: 0, y: 444, w: 760, h: 56 });
  assert.deepEqual(bottomStrip(2), { x: 0, y: 388, w: 760, h: 112 });
});

/* ---------- gallery ---------- */
test("buildGallery pads with samples up to size, newest real entries first", () => {
  const past = [{ url: "a" }, { url: "b" }];
  const g = buildGallery(past, () => ({ url: "sample" }), 5);
  assert.equal(g.length, 5);
  assert.deepEqual(g.map(x => x.url), ["a", "b", "sample", "sample", "sample"]);
  assert.deepEqual(realEntries(g).map(x => x.url), ["a", "b"]);
  assert.equal(buildGallery([1, 2, 3, 4, 5, 6], () => ({}), 4).length, 4);     // never exceeds size
});

/* ---------- game flow ---------- */
const play = () => {
  const g = createGame({ me: "Alex", friends: ["Joe", "Sam", "Peter"] });
  g.startGame();
  return g;
};

test("full game: head → send → body → pass → legs → reveal", () => {
  const g = play();
  assert.equal(g.turn().label, "HEAD 1/3");
  assert.equal(g.turn().isFirst, true);

  assert.equal(g.submitSegment("seg0"), "send");
  g.togglePick("Sam"); assert.equal(g.canSend(), false);
  g.togglePick("Joe"); assert.equal(g.canSend(), true);
  assert.equal(g.confirmSend(), true);
  assert.deepEqual(g.state.players, ["Alex", "Sam", "Joe"]);

  let t = g.advance();
  assert.equal(t.label, "BODY 2/3"); assert.equal(t.player, "Sam"); assert.equal(t.previous, "Alex");
  assert.equal(g.previousSegment(), "seg0");

  assert.equal(g.submitSegment("seg1"), "pass");
  t = g.advance();
  assert.equal(t.label, "LEGS 3/3"); assert.equal(t.isLast, true); assert.equal(t.player, "Joe");

  assert.equal(g.submitSegment("seg2"), "reveal");
  assert.deepEqual(g.credits(), [{ part: "head", player: "Alex" }, { part: "body", player: "Sam" }, { part: "legs", player: "Joe" }]);

  const entry = g.saveDrawing("data:png", "1/1/2026");
  assert.deepEqual(entry, { url: "data:png", date: "1/1/2026", names: "Alex, Sam, Joe" });
  assert.equal(g.state.past[0], entry);
});

test("pick order is drawing order; max two; toggling removes", () => {
  const g = play();
  g.togglePick("Peter"); g.togglePick("Joe"); g.togglePick("Sam");     // third is ignored
  assert.deepEqual(g.state.picks, ["Peter", "Joe"]);
  assert.equal(g.pickIndex("Joe"), 1);
  g.togglePick("Peter");
  assert.deepEqual(g.state.picks, ["Joe"]);
  assert.equal(g.confirmSend(), false);                                // not enough picked
});

test("addFriend rejects blanks and duplicates, accepts emails", () => {
  const g = play();
  assert.equal(g.addFriend("  "), null);
  assert.equal(g.addFriend("joe"), null);                              // duplicate of "Joe"
  assert.equal(g.addFriend("kim@example.com"), "Kim");
  assert.deepEqual(g.state.friends, ["Joe", "Sam", "Peter", "Kim"]);
});

test("toggleSeconds: tap again returns to the default; themes wrap", () => {
  const g = play();
  assert.equal(g.state.secs, DEFAULT_SECONDS);
  assert.equal(g.toggleSeconds(180), 180);
  assert.equal(g.toggleSeconds(300), 300);
  assert.equal(g.toggleSeconds(300), DEFAULT_SECONDS);
  g.prevTheme(); assert.equal(g.theme().name, "Dragon");
  g.nextTheme(); assert.equal(g.theme().name, "Monster");
  assert.equal(g.detail(0), "eyes, teeth, horns");
});

test("startGame resets a previous game but keeps history and friends", () => {
  const g = play();
  g.submitSegment("x"); g.saveDrawing("u", "d");
  g.startGame();
  assert.equal(g.state.phase, 0);
  assert.deepEqual(g.state.segs, [null, null, null]);
  assert.equal(g.state.past.length, 1);
  assert.equal(g.state.friends.length, 3);
});
