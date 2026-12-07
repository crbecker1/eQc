# eQc Draw — Design Rules

The rules the UI must follow. If the prototype and this file disagree, one of them is wrong. Fix it the same day, and don't leave the drift.

**Source of truth:** the Figma file *EQC-Prototype v1* (`IJgQKF1et5qnYRZO3fhvXG`), page "ECQ prototype". Order of authority: Figma > this file > the code (`index.html`, `html/`, `css/`, `js/` — see [README](README.md)). If the code does something Figma doesn't show, it's either listed under [Known deviations](#known-deviations) or it's a bug.

---

## 1. Principles

1. **Hand-drawn, not slick.** Heavy ink outlines, offset shadows, slab-serif headings, handwriting accents. It should feel like a notebook.
2. **One primary action per screen**, always the orange button, always bottom-centre.
3. **iPad first.** The canvas is 834×1194 (iPad Pro 11" portrait). Touch targets are ≥ 50px tall.
4. **The drawing is the product.** Nothing competes with the canvas on the draw screen.
5. **Hidden until the reveal.** Players only ever see the bottom edge of the previous drawing.

## 2. Tokens

Defined as Figma variables in the collection **eQ tokens** and as CSS custom properties in `:root`. Don't hard-code hex values in components. Add a token first.

| Token | Value | Use |
|---|---|---|
| `--paper` | `#fffdf8` | Screen background |
| `--card` | `#fffdf7` | Cards, chips, unselected buttons |
| `--ink` | `#1a1a1a` | All text, outlines, shadows |
| `--mute` | `#8a8673` | Secondary text, dividers between tool groups |
| `--accent` | `#ff5a36` | Primary buttons, header bar, timer bar, DONE / PLAY AGAIN, overlap guide, `#1`/`#2` ranks, counts. **Fixed.** It no longer changes per theme |
| `--sel` | `#fff3ee` | Selected friend row fill |
| `--blush` | `#fca5a5` | Profile screen background only |
| `--nav` / `--nav-on` | `#f5a898` / `#ef5f00` | Navigation drawer / its active item |
| `--line` | `#e5e5e5` | Hairlines on the login card and profile inputs |
| white | `#ffffff` | Canvas, login card, avatar fill |

Rules:
- Text is `--ink` or `--mute`. No other text colours except the low-time timer red `#d6232a`.
- Orange (`--accent`) means "go" and "progress". Don't use it for decoration.

## 3. Typography

Four families, four jobs. Don't mix the jobs.

| Family | Weights | Job |
|---|---|---|
| **Zilla Slab** (slab serif) | 600 | Logo wordmark, primary buttons, the headings "Who draws with you?", the notification card, "Your Exquisite Corpse", "ta-da!" |
| **Faustina** (serif) | 600 | Theme card title (64px) and theme name in the draw brief (18px) |
| **Inter** (sans) | 300–700 | All UI text: body, labels, chips, tools, tagline, screen titles, the "Draw" under the logo (Light) |
| **Kalam** (handwriting) | 400, 700 | Timer, theme prompts' placeholder, guide label, friend input placeholder |

Common sizes (px): primary button 44 · wordmark 44 (155 on onboarding) · theme title 64 · screen title 36 (Inter Bold) · send heading 44 · notification 44 · friend row 30 · body/prompt 20 · tool/chip/pill 16–18 · login card text 14.

## 4. Shape, borders, shadows

- **Outline:** `--ink`, 3px on chips, tools and pills, 4px on buttons, cards, inputs, friend rows and the canvas, 5px on the theme card.
- **Button shadow:** `0 6px 0 --ink`, straight down, no blur. Used on primary buttons, pills and the canvas. Pressed state moves the element 4px down and shrinks the shadow to 2px.
- **Card shadow:** `6px 6px 0 --ink`, used on selected friend rows and the reveal frame. My eQc's thumbnails use 3px.
- **Radii:** primary buttons 32 · pills 60 · cards 22–28 · tool buttons 18 · size/line-type buttons 18 · inputs 16 (profile inputs fully round, login inputs 8) · canvas 8.
- The login card is the one exception to the heavy look: white, 1px `--line`, radius 14, subtle shadow.

## 5. Components

| Component | Rule |
|---|---|
| **Logo (wide)** | Snail image, then "eQc" (Zilla Slab 600) with "Draw" (Inter Light, `#262626`) stacked under it. Top-left of every in-game screen. Scales: login ×2.55, onboarding ×3.53 stacked. |
| **Primary button** | Orange, Zilla Slab 600 44px, 85px tall, arrow icon after the label, 4px outline, 6px shadow. Label is the next step: `Login`, `Draw`, `SEND`, `START BODY`, `Invite`. |
| **Pill button** | Inter 500, `--card` fill, 3px outline, 6px shadow. `DONE` and `PLAY AGAIN` use `--accent` fill. Time buttons (`3 min`) use the same pill, selected is an `--ink` fill. |
| **Chip** | Inter 500 16px, 3px outline, radius 30. Shows where you are (`HEAD 1/3`, `send to`, `pass the iPad`). Not tappable. Used on the draw, send and pass screens. |
| **Header** | Logo left, screen title centred (Inter Bold 36, optional 46px icon), menu button (waves, 40px) right, then a 12px orange bar. Used on Theme, Reveal, Profile, My Friends and My eQc's. Onboarding shows only the menu button. |
| **Navigation drawer** | 463px panel from the right, `--nav` fill, a 12px black shadow on its left edge. Close (×) top-left, then eQc Draw (home), Profile, My Friends (count), My eQc's (count). The active item is `--nav-on`. Setting and the credit line sit at the bottom. |
| **Tool button** | Icon + label, 3px outline, radius 18. Selected is an `--ink` fill with white text and icon. Exactly one drawing tool is selected at a time. |
| **Size / line-type button** | 60×60, radius 18. Size has 2 options (6 / 12px dot), Line Type has 2 (round / flat). Selected is inverted. |
| **Colour swatch** | 54px circle, 4px outline, 4 columns, 19 colours. Selected has a 5px `--accent` ring. |
| **Friend row** | 100px tall, avatar (initial in a 68px ring), name, rank (`#1` / `#2`) on the right. Max two selected on Send. Display only on My Friends. |
| **Overlap guide** | Dashed `--accent` line 56px above the canvas bottom (and below the top for body and legs), with a Kalam label. |
| **Icons** | Single 24px set drawn in `currentColor` so they follow the text colour. Source SVGs live in `assets/`. |

## 6. Layout

- Stage 834×1194, scaled to fit the viewport, corner radius 28. Content gutters are 40px.
- Top bar or header sits 34–36px from the top. A primary button sits 48px from the bottom.
- The draw screen is a fixed stack: top bar → timer bar (12px) → brief row → canvas (760×500) → tools row. The tools row has four columns separated by 4px `--mute` rules: Drawing tools, Size + Line Type, Correction Tools, Color Palette. Don't add anything between the top bar and the canvas.
- The canvas is 760×500 with a 56px overlap strip. Strip height is a game rule, so don't change it casually.

## 7. Screen flow

`0 Login → 1 Onboarding → 2 Theme → 3 Draw (head) → 4 Send → 5 Pass the iPad → 6 Draw (body) → 5 Pass → 6 Draw (legs) → 7 Reveal → 2 Theme`

Reachable from the menu on Onboarding, Theme, Reveal and the three below: `8 Profile`, `9 My Friends`, `9 My eQc's`. The draw, send and pass screens have no menu button, so players can't leave mid-turn.

- Send is shown once, after the head. The chain is then fixed.
- Pass screens use the real bottom edge of the previous drawing, not a placeholder.
- Reveal unfolds head → body → legs, then offers SAVE PNG and PLAY AGAIN. Each finished drawing is added to My eQc's.

## 8. Behaviour rules

- **Timer:** each part is timed. Default is 90 seconds (1:30, as in Figma). The Theme card offers 3, 5 and 8 minutes, and tapping the selected time again returns to the default. Timer text and bar turn `#d6232a` at ≤ 10s. At 0 the turn ends automatically.
- **Apple Pencil:** pen strokes are pressure-sensitive. After a pen touch, finger touches are ignored for 4s (palm rejection).
- **Undo/redo:** Undo button and Cmd/Ctrl+Z. Redo is Cmd/Ctrl+Shift+Z only, with no button.
- **Eraser** switches back to Pen when a colour is picked.
- **Colours:** one 19-colour palette for every theme, black first.
- **Next player** sees only the strip, and the note says so. Don't reveal more.
- **Counts** in the drawer (friends, eQc's) are live, not fixed numbers.

## 9. Keep-us-honest rules

Before merging any UI change:

1. **Figma first.** Visual changes start in Figma, then land in code. If you changed code first, update Figma in the same PR or log it below.
2. **No new colours, fonts, sizes or radii** without adding them to this file. If you reach for `#something`, stop and add a token.
3. **Screenshot diff.** Compare each touched screen against its Figma frame at 834×1194. Differences are either fixed or listed under Known deviations.
4. **One primary button per screen**, orange, with an arrow. Anything else is a pill.
5. **Copy comes from Figma.** Don't rewrite labels in code. Fix the Figma text instead. Where a typo is obvious, fix it in code and log it below.
6. **Check the full loop.** Run login → reveal once, including the pen tools and the menu, before saying "done". Check that the console is clean.
7. **Placeholder means placeholder.** Anything not designed yet is listed below. It doesn't quietly become the design.
8. **Update this file** when a rule changes. Rule changes ship with the code that needs them.

## 10. Known deviations

Things in the prototype that don't (yet) match Figma. Clear each one by fixing the code or the design, then delete the line.

| Area | Gap | Owner |
|---|---|---|
| Themes | Only **Monster** is designed. Robot, Alien, Pirate and Dragon use placeholder art made in code. | Design |
| Draw | The "legs" turn has no Figma frame. It reuses the body layout. | Design |
| Copy | Tagline "A collaborative drawing game for creating together and" is cut off in Figma (Login, Onboarding). Copied as-is. | Design |
| Copy | Typos in Figma fixed in code: "Equisite" → "Exquisite", "Color Pallete" → "Color Palette", "Instragram" → "Instagram". | Design |
| Copy | Figma writes the head prompt with a comma ("…head, eyes, teeth") and the body prompt with a dash. Code uses the dash for all three. | Design |
| Palette | The Figma palette repeats the magenta `#fd0074` (rows 1 and 3, column 4). Copied as-is. | Design |
| Tools | **Marker** has no spec beyond its icon. Code uses 80% opacity and a medium width. Line Type "flat" is the default because Figma shows it selected. | Design |
| Pass screen | Figma's strip is an empty box with two dividers. Code shows the real bottom edge of the previous drawing. This is intentional. | Both |
| Profile | The last field is labelled "Age" twice in Figma. Fields are placeholders and nothing is saved. | Design |
| My eQc's | Fills up to 12 cards with a seeded sample figure so the gallery isn't empty. Real drawings come first. | Eng |
| My Friends / eQc's | Invite, Facebook, Instagram and Setting show a toast only. Nothing is sent. | Eng |
| Theme | The Figma frame shows no time selected. Code defaults to 90s with no chip highlighted. | Design |
| Login | Prototype only: any login button continues. No validation, no real auth. | Eng |
| Send | The friend input accepts an email but only keeps the part before the "@". No invitations are sent. | Eng |
| Fonts | Zilla Slab, Faustina, Inter and Kalam load from Google Fonts. Offline, it falls back to system fonts. | Eng |
