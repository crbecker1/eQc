// Unit tests for js/core — pure logic, no browser needed.  Run: npm test   (or: node --test tests/)
import { test } from "node:test";
import assert from "node:assert/strict";

import { createGame } from "../js/core/game.js";
import { createDraft } from "../js/core/draft.js";
import { normalizeFriendName, extractEmail, togglePick, canSend } from "../js/core/friends.js";
import { createLocalRepository } from "../js/data/local-repository.js";
import { assertRepository } from "../js/core/repository.js";
import { formatTime, isLowTime, timeFraction, createCountdown } from "../js/core/timer.js";
import { StrokeHistory, createStroke, strokeWidth, shouldRejectTouch, toPadPoint, pressureWidth } from "../js/core/drawing.js";
import { stitchLayout, bottomStrip } from "../js/core/geometry.js";
import { buildGallery, realEntries } from "../js/core/gallery.js";
import { DEFAULT_SECONDS, PAD, THEMES } from "../js/core/config.js";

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

/* ---------- friends: picks & email ---------- */
test("togglePick: order is drawing order, max two, toggling removes", () => {
  let p = [];
  p = togglePick(p, "Peter"); p = togglePick(p, "Joe"); p = togglePick(p, "Sam");     // third ignored
  assert.deepEqual(p, ["Peter", "Joe"]);
  assert.equal(canSend(p), true);
  p = togglePick(p, "Peter");
  assert.deepEqual(p, ["Joe"]);
  assert.equal(canSend(p), false);
});

test("togglePick does not mutate its input", () => {
  const a = ["Joe"]; togglePick(a, "Sam");
  assert.deepEqual(a, ["Joe"]);
});

test("extractEmail", () => {
  assert.equal(extractEmail(" Kim@Example.com "), "kim@example.com");
  assert.equal(extractEmail("kim"), "");
  assert.equal(extractEmail("a@b"), "");
});

/* ---------- draft (theme/time choice) ---------- */
test("draft: tap a time again returns to the default; themes wrap", () => {
  const d = createDraft();
  assert.equal(d.state.secs, DEFAULT_SECONDS);
  assert.equal(d.toggleSeconds(180), 180);
  assert.equal(d.toggleSeconds(300), 300);
  assert.equal(d.toggleSeconds(300), DEFAULT_SECONDS);
  d.prev(); assert.equal(d.theme().name, "Dragon");
  d.next(); assert.equal(d.theme().name, "Monster");
  assert.equal(d.detail(0), "eyes, teeth, horns");
  d.toggleSeconds(480);
  assert.deepEqual(d.toGameOptions(), { theme: "Monster", seconds: 480 });
});

test("themes: ROYGBIV order, one distinct colour each", () => {
  assert.deepEqual(THEMES.map(t => t.name), ["Monster", "Pirate", "Submarine", "Alien", "Robot", "Airplane", "Dragon"]);
  assert.deepEqual(THEMES.map(t => t.color), ["#e5322d", "#ff8a1f", "#ffd21f", "#3fae49", "#2a7de1", "#4b3fb8", "#8e44c9"]);
  assert.equal(new Set(THEMES.map(t => t.color)).size, THEMES.length);
  for (const t of THEMES) assert.equal(t.lines.length, 3);
});

/* ---------- game engine ---------- */
test("engine: head → send → body → pass → legs → reveal", () => {
  const g = createGame({ me: "Alex" });
  g.startGame({ theme: "Robot", seconds: 120 });
  assert.equal(g.state.secs, 120);
  assert.equal(g.theme().name, "Robot");
  assert.equal(g.turn().label, "HEAD 1/3");
  assert.equal(g.turn().isFirst, true);

  assert.equal(g.submitSegment("seg0"), "send");
  assert.equal(g.confirmSend(["Sam"]), false);                         // needs two
  assert.equal(g.confirmSend(["Sam", "Joe"]), true);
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
});

test("engine: addFriend rejects blanks and duplicates, accepts emails", () => {
  const g = createGame();
  assert.equal(g.addFriend("  "), null);
  assert.equal(g.addFriend("joe"), null);                              // duplicate of "Joe"
  assert.equal(g.addFriend("kim@example.com"), "Kim");
  assert.deepEqual(g.state.friends, ["Joe", "Sam", "Peter", "Kim"]);
});

test("engine: startGame resets a previous game but keeps history and friends", () => {
  const g = createGame();
  g.startGame({ theme: "Monster", seconds: 90 });
  g.submitSegment("x"); g.saveDrawing("u", "d");
  g.startGame({ theme: "Alien", seconds: 90 });
  assert.equal(g.state.phase, 0);
  assert.deepEqual(g.state.segs, [null, null, null]);
  assert.equal(g.state.past.length, 1);
  assert.equal(g.state.friends.length, 3);
  assert.equal(g.theme().name, "Alien");
});

/* ---------- local repository (the contract the UI relies on) ---------- */
const fakeImaging = { strip: s => ({ stripOf: s }), stitch: segs => `stitched:${segs.join("+")}` };
const repoFor = () => createLocalRepository({ imaging: fakeImaging, gameOptions: { me: "Alex" } });

test("local repository satisfies the GameRepository contract", () => {
  assertRepository(repoFor());
  assert.throws(() => assertRepository({}), /missing/);
});

test("local repository: a full game through the contract", async () => {
  const repo = repoFor();
  assert.deepEqual(await repo.listFriends(), [{ name: "Joe" }, { name: "Sam" }, { name: "Peter" }]);

  const { gameId } = await repo.createGame({ theme: "Monster", seconds: 180 });
  let t = await repo.getTurn(gameId);
  assert.equal(t.part, "head"); assert.equal(t.seconds, 180); assert.equal(t.theme, "Monster");
  assert.equal(t.strip, null);                                          // first turn has nothing to continue

  assert.deepEqual(await repo.submitSection(gameId, "H"), { next: "send" });
  await assert.rejects(repo.sendInvites(gameId, [{ name: "Sam" }]), /two friends/);
  assert.deepEqual(await repo.listMyGames(), []);                         // nothing waiting before it's sent
  await repo.sendInvites(gameId, [{ name: "Sam" }, { name: "Joe" }]);

  const waiting = await repo.listMyGames();                               // sent, not finished: a waiting entry with the sent date
  assert.equal(waiting.length, 1);
  assert.deepEqual({ url: waiting[0].url, status: waiting[0].status, sentTo: waiting[0].sentTo, waitingOn: waiting[0].waitingOn }, { url: null, status: "drawing", sentTo: "Sam, Joe", waitingOn: "Sam" });
  assert.match(waiting[0].date, /^\d{1,2}\/\d{1,2}\/\d{4}$/);

  t = await repo.getTurn(gameId);
  assert.equal(t.part, "body"); assert.equal(t.player, "Sam"); assert.equal(t.previous, "Alex"); assert.equal(t.sentOn, waiting[0].date);
  assert.deepEqual(t.strip, { stripOf: "H" });                           // only the strip, never the section itself
  assert.equal("section" in t || "segment" in t, false);

  assert.deepEqual(await repo.submitSection(gameId, "B"), { next: "pass" });
  t = await repo.getTurn(gameId);
  assert.equal(t.part, "legs"); assert.equal(t.player, "Joe"); assert.deepEqual(t.strip, { stripOf: "B" });

  await assert.rejects(repo.getReveal(gameId), /isn't finished/);        // not before the end
  assert.deepEqual(await repo.submitSection(gameId, "L"), { next: "reveal" });
  const rev = await repo.getReveal(gameId);
  assert.equal(rev.url, "stitched:H+B+L");
  assert.deepEqual(rev.credits.map(c => c.player), ["Alex", "Sam", "Joe"]);

  const mine = await repo.listMyGames();
  assert.equal(mine.length, 1);
  assert.deepEqual({ url: mine[0].url, names: mine[0].names, status: mine[0].status }, { url: "stitched:H+B+L", names: "Alex, Sam, Joe", status: "complete" });
});

test("local repository: quitting drops the game, including its waiting entry", async () => {
  const repo = repoFor();
  const { gameId } = await repo.createGame({ theme: "Monster", seconds: 180 });
  await repo.submitSection(gameId, "H");
  await repo.sendInvites(gameId, [{ name: "Sam" }, { name: "Joe" }]);
  await repo.quitGame(gameId);
  assert.deepEqual(await repo.listMyGames(), []);
  await assert.rejects(repo.getTurn(gameId), /Unknown game/);
});

test("local repository: addFriend and stale game ids", async () => {
  const repo = repoFor();
  assert.deepEqual(await repo.addFriend("kim@example.com"), { name: "Kim" });
  assert.equal(await repo.addFriend("kim"), null);
  assert.equal((await repo.listFriends()).length, 4);
  await assert.rejects(repo.getTurn("nope"), /Unknown game/);
});
