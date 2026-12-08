// Keeps the installable/offline setup honest.  Run: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const read = p => readFileSync(join(root, p), "utf8");
const walk = d => readdirSync(join(root, d)).flatMap(n => {
  const p = `${d}/${n}`;
  return statSync(join(root, p)).isDirectory() ? walk(p) : [p];
});

const sw = read("sw.js");
const precache = JSON.parse(sw.match(/const PRECACHE = (\[[\s\S]*?\]);/)[1]);

test("service worker precache lists only files that exist", () => {
  for (const f of precache) if (f !== "./") assert.ok(existsSync(join(root, f)), `${f} is in PRECACHE but missing`);
});

test("service worker precaches every css/, html/ and js/ file", () => {
  const missing = ["css", "html", "js"].flatMap(walk).filter(f => !f.includes("/.") && !precache.includes(f));
  assert.deepEqual(missing, [], "add these to PRECACHE in sw.js");
});

test("assets referenced by the code are precached", () => {
  const code = ["css", "html", "js"].flatMap(walk).map(read).join("\n") + read("index.html") + read("manifest.webmanifest");
  const used = [...new Set(code.match(/assets\/[\w./-]+\.(svg|png)/g) ?? [])];
  assert.deepEqual(used.filter(f => !precache.includes(f)), []);
});

test("manifest is valid for installing on iPad/Android", () => {
  const m = JSON.parse(read("manifest.webmanifest"));
  assert.equal(m.display, "standalone");
  assert.ok(m.name && m.short_name && m.start_url && m.scope);
  for (const i of m.icons) assert.ok(existsSync(join(root, i.src)), `${i.src} missing`);
  assert.ok(m.icons.some(i => i.sizes === "512x512") && m.icons.some(i => i.sizes === "192x192"));
});

test("index.html has the iOS home-screen tags", () => {
  const h = read("index.html");
  for (const needle of ['rel="manifest"', 'rel="apple-touch-icon"', 'apple-mobile-web-app-capable']) assert.ok(h.includes(needle), needle);
  assert.ok(existsSync(join(root, "assets/icons/icon-180.png")));
});

test("all URLs are relative, so the app works under a GitHub Pages sub-path (/eQc/)", () => {
  const code = [...["html", "js"].flatMap(walk), "index.html", "manifest.webmanifest"].map(read).join("\n");
  assert.doesNotMatch(code, /(?:src|href|fetch\()\s*=?\s*["'`]\/[^/]/);
});

test("sw.js parses and registers install/activate/fetch handlers", async () => {
  const { runInNewContext } = await import("node:vm");
  const handlers = {};
  runInNewContext(sw, { self: { addEventListener: (t, f) => { handlers[t] = f; } }, caches: {}, location: { origin: "http://x" }, URL, Response, fetch: () => {} });
  assert.deepEqual(Object.keys(handlers).sort(), ["activate", "fetch", "install"]);
});
