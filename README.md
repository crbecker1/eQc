# eQc Draw

A clickable iPad prototype (834 × 1194) of **eQc Draw** — a collaborative "exquisite corpse" drawing game.
One player draws a **head**, passes the iPad on, a friend draws the **body** seeing only the bottom edge of the head, and a third draws the **legs**. Then the three sections unfold into one creature.

It is plain HTML, CSS and JavaScript (ES modules) — **no build step and no dependencies**.

## Run it

ES modules and the HTML partials are loaded with `fetch`, so the folder must be served over HTTP (opening `index.html` from `file://` won't work).

```bash
npm start            # or: python3 -m http.server 5173 --bind 127.0.0.1
```

Then open <http://127.0.0.1:5173>. Fonts load from Google Fonts, so you need a network connection for the intended typography.

On a desktop the 834 × 1194 stage is scaled to fit the window; on an iPad it supports Apple Pencil (pressure, palm rejection).

## Test

Business logic is covered by unit tests that run in plain Node (≥ 20), no browser needed:

```bash
npm test
```

## Install on an iPad & deploy

The app is an installable web app (PWA): `manifest.webmanifest`, the home-screen icons in `assets/icons/`, the iOS meta tags in `index.html`, and `sw.js` (offline cache; Google Fonts are cached after their first load).

**Hosting (GitHub Pages).** `.github/workflows/pages.yml` runs `npm test` and publishes the site on every push to `main`. One-time setup in the repo: **Settings → Pages → Build and deployment → Source: GitHub Actions**. The site is then at `https://<user>.github.io/eQc/` (all URLs are relative, so the sub-path works).

**Installing.** On the iPad open the URL in **Safari → Share → Add to Home Screen**. It then launches full-screen with its own icon. (The Pencil works in Safari too; installing just removes the browser chrome.)

**Updating.** Push to `main`; installed copies show the new version on the next launch after the one that fetched it. Bump `VERSION` in `sw.js` to force old caches to be dropped, and add any new `css/`, `html/` or `js/` file to its `PRECACHE` list (a test fails if you forget). The service worker is skipped on `localhost` so development always sees fresh files; add `?sw` to the URL to test it.

## Project structure

```
index.html            Shell: <head>, the #stage container, and the module entry point
html/
  screens/*.html      One partial per screen (login, splash, theme, draw, send, pass, reveal, profile, friends, eqcs)
  nav.html            The slide-out navigation drawer
css/
  main.css            Entry point — @imports everything below, in order
  tokens.css          Design tokens (colours, fonts) as CSS variables
  base.css            Reset, stage, screen container
  components/         Shared pieces: logo, buttons, header, friend list, action row, toast, …
  nav.css             Navigation drawer
  screens/*.css       Styles specific to one screen
js/
  main.js             Entry point: loads markup, creates the game + router, wires the screens
  core/               ★ Business logic — pure functions/state, NO DOM, unit-tested
    config.js           Constants: palette, themes, tool widths, times, pad size
    game.js             Single-device game engine: turn order, friends, history
    draft.js            The theme/time being chosen before a game exists
    repository.js       ★ GameRepository contract (the UI↔state seam) + assertRepository()
    friends.js          Name/email handling, friend picking rules
    drawing.js          Strokes, undo/redo history, palm rejection, pointer→pad mapping
    timer.js            Time formatting + countdown
    geometry.js         How the three sections stitch together
    gallery.js          My eQc's list building
  data/               GameRepository implementations
    local-repository.js Single device, in memory (pass-the-iPad). Image ops are injected, so it's Node-testable
    (supabase-repository.js planned — see docs/backend-design.md)
  ui/                 ★ Front end — rendering and input (DOM + canvas)
    dom.js              $ / $$ helpers, icon & logo hydration
    router.js           Screen switching with onEnter / onLeave hooks
    stage.js, toast.js, nav.js, theme-art.js, sample-figure.js, icons.js
    canvas/             Canvas rendering (render.js), pointer input (pad.js), strip/stitch image ops (imaging.js)
    screens/*.js        One module per screen: reads state from `game`, renders, handles clicks
manifest.webmanifest  Install metadata (name, icons, standalone display)
sw.js                 Service worker (offline cache)
.github/workflows/    GitHub Pages deploy
assets/               SVG artwork exported from Figma (logo, monster, icons) and app icons (assets/icons/)
tests/                Node unit tests for js/core
docs/                 Design notes (backend-design.md: planned remote multiplayer)
design.md             UI rules and known deviations from the Figma design
```

### The core / ui split

- **`js/core`** decides *what happens*: whose turn it is, which friends are picked, whether Send is allowed, how long a section is, how sections stitch together. It imports nothing from the DOM, so it can be tested in Node and reused by another front end (native app, server).
- **`js/ui`** decides *how it looks and feels*: it renders HTML/canvas from the game's state and turns clicks and pointer events into calls on the game.
- Drawn sections are opaque handles to the core (in the browser they are `<canvas>` elements), which is what keeps the core free of DOM types.
- **The UI never touches game state directly — it goes through a `GameRepository`** (`js/core/repository.js`). Today that is `data/local-repository.js` (one device, in memory); a remote implementation can replace it in `main.js` without touching any screen. `getTurn()` returns only the *bottom strip* of the previous section, never the whole drawing, so the hidden-strip rule holds for any backend.
- Dependencies only point one way: `ui → data → core`. Never import from `ui/` inside `core/` or `data/`.

### Game flow

```
login → splash → theme → draw (head) → send → pass → draw (body) → pass → draw (legs) → reveal
                                  menu drawer ⇢ profile · my friends · my eQc's
```

The repository drives the turn order: `submitSection()` returns which screen is next (`"send" | "pass" | "reveal"`), `sendInvites()` locks in the friends, and `getTurn()` describes whose turn it is. The local implementation delegates to `core/game.js`. Each screen module registers `onEnter`/`onLeave` with the router, so any code can call `router.go("s-theme")` without knowing how that screen is set up.

## Contributing

- **Design first.** The Figma file *EQC-Prototype v1* is the source of truth; [`design.md`](design.md) records the rules and every place the prototype deliberately differs. Follow its keep-honest checklist when changing UI.
- **Changing a screen's look** → edit `html/screens/<name>.html` and `css/screens/<name>.css`. Reusable styles go in `css/components/`.
- **Changing a rule** (palette, drawing times, turn order, name handling…) → edit `js/core/` and add or update a test in `tests/`.
- **Changing what a game operation does or returns** → update the contract in `js/core/repository.js`, every implementation in `js/data/`, and the repository tests.
- **Adding a screen** → add `html/screens/<name>.html` and `css/screens/<name>.css` (+ `@import` in `css/main.css`), add `js/ui/screens/<name>.js` exporting `init<Name>({ game, router })`, then register the id in `SCREENS` and call the init in `js/main.js`.
- **Adding an icon** → add the SVG (using `currentColor`) to `js/ui/icons.js` and use `<i class="ic" data-i="name"></i>`.
- Keep `npm test` green and check the full flow in a browser at 834 × 1194 before opening a PR.
- A debug hook is exposed as `window.__eq` (`game`, `state`, `finishDraw`, `strokes`, `openNav`) for scripted browser tests.

## Status

Prototype. Login, profile, sharing buttons and the Settings item are stubs; only the **Monster** theme has final artwork. See *Known deviations* in `design.md`.
