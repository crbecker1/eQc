# Self-hosting eQc Draw

The app is static files, so any web server works. The one hard requirement is **HTTPS**: iPad Safari only installs the app to the home screen, and only runs the service worker, over a secure origin.

## Option A — a small server with Docker + Caddy (recommended)

1. Get a VPS (or any always-on machine) with ports 80 and 443 reachable, and point a DNS **A record** for your domain (e.g. `eqc.example.com`) at it.
2. Install Docker, clone this repo on the server.
3. From the repo root:
   ```bash
   SITE_ADDRESS=eqc.example.com docker compose -f deploy/docker-compose.yml up -d --build
   ```
   Caddy fetches and renews the HTTPS certificate on its own.
4. Open `https://eqc.example.com` on the iPad → Share → Add to Home Screen.

**Updating:** `git pull`, then re-run the same command. Bump `VERSION` in `sw.js` if you need installed copies to drop their old cache.

**Local check without HTTPS:** `SITE_ADDRESS=:80 docker compose -f deploy/docker-compose.yml up --build`, then open <http://localhost>.

## Option B — an existing web server (nginx, Apache, shared hosting)

Copy `index.html`, `manifest.webmanifest`, `sw.js`, `css/`, `html/`, `js/` and `assets/` into the web root, over HTTPS. Serve `sw.js`, `manifest.webmanifest` and `index.html` with `Cache-Control: no-cache`, and make sure `.webmanifest` is sent as `application/manifest+json` (or `application/json`). Installing under a sub-path such as `/eqc/` also works — all URLs are relative.

## Notes

- Nothing here stores data; there is no backend yet (see `docs/backend-design.md`). Hosting is only the static app.
- Fonts still load from Google Fonts. To avoid third-party requests, bundle the four font families locally and update the `<link>` in `index.html` and the `FONT_HOSTS` list in `sw.js`.
- GitHub Pages deploy (`.github/workflows/pages.yml`) is independent; delete that file if you don't want it.
