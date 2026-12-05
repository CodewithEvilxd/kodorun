# KodoRun Cloud Relay Deployment Guide

KodoRun requires two long-lived Bun services for global remote pairing:

1. **Manager (`server/manager`)** — SQLite session control plane (`PORT=8899`, `/health`)
2. **Proxy (`server/proxy`)** — Encrypted dual-channel WebSocket gateway (`PORT=3000`, `/health`)

> Vercel (`https://kodorun.vercel.app`) hosts static/serverless web pages & APK downloads only. Persistent SQLite + WebSocket relays require a container/VPS host or Cloudflare Tunnel.

---

## Option 1 · One-Click Blueprint on Render (Free Tier Ready)

1. Open **[dashboard.render.com/blueprints](https://dashboard.render.com/blueprints)** and connect **`CodewithEvilxd/kodorun`**.
2. Render reads [`render.yaml`](../render.yaml) and deploys both `kodorun-manager` and `kodorun-proxy` on `plan: free`.
3. During Blueprint setup, enter the **same secret string** for `PROXY_PASSWORD` on both services.
4. Once both URLs are generated (e.g. `https://kodorun-manager.onrender.com` and `https://kodorun-proxy.onrender.com`):
   - On `kodorun-manager`: set `PROXIES=https://kodorun-proxy.onrender.com`
   - On `kodorun-proxy`: set `MANAGER_URL=https://kodorun-manager.onrender.com` and `PUBLIC_URL=https://kodorun-proxy.onrender.com`
   - Manager automatically trusts `PROXY_PASSWORD` on startup — no manual admin panel setup required.
5. Add custom domains (`manager.kodorun.dev` / `gateway.kodorun.dev`) OR paste the two `*.onrender.com` URLs into **Settings -> Relay Server & Env** inside the Android app.

*(For permanent SQLite retention across Render restarts, upgrade both services to `plan: starter` and mount a 1 GB disk at `/data` with `MANAGER_DB_PATH=/data/manager.db`.)*

---

## Option 2 · Any VPS with Docker Compose

```bash
cd server
export MANAGER_ADMIN_PASSWORD="choose-a-strong-password"
export PROXY_PASSWORD="choose-a-proxy-secret"
export MANAGER_URL="https://manager.kodorun.dev"
export PUBLIC_URL="https://gateway.kodorun.dev"
export PROXIES="https://gateway.kodorun.dev"

docker compose up -d --build
```

Terminate TLS (HTTPS/WSS) in front of ports `8899` and `3000` using Caddy, Nginx, or Cloudflare.

---

## Option 3 · Instant Free Remote Relay from Your Own PC (Cloudflare Tunnel)

Run one command on Windows/macOS/Linux (requires `bun` + `cloudflared`):

```bash
node server/start-public-relay.mjs
```

It automatically:
- Allocates two public HTTPS/WSS Cloudflare quick-tunnel URLs
- Boots Manager (`8899`) + Proxy (`3000`) pre-wired with matching `PROXY_PASSWORD`
- Prints the exact Manager URL, Gateway `wss://` URL, and `npx kodorun-cli -n` command to pair over mobile data immediately.
