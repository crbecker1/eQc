# Build from the repo root:  docker build -f deploy/Dockerfile -t eqc .
FROM caddy:2-alpine
COPY deploy/Caddyfile /etc/caddy/Caddyfile
# Only what the app needs at runtime (same set the Pages workflow publishes).
COPY index.html manifest.webmanifest sw.js /srv/
COPY css /srv/css
COPY html /srv/html
COPY js /srv/js
COPY assets /srv/assets
