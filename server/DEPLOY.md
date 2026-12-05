# KodoRun Cloud Relay Deployment Guide

KodoRun requires two long-lived Bun services for global remote pairing:

1. **Manager (`server/manager`)** — SQLite session control plane (`PORT=8899`, `/health`)
2. **Proxy (`server/proxy`)** — Encrypted dual-channel WebSocket gateway (`PORT=3000`, `/health`)

> Vercel only serves static/serverless frontend routes (`https://kodorun.vercel.app`). Persistent WebSockets + SQLite require a container/VPS host such as **Render**, **Railway**, **Fly.io**, or **Docker VPS**.

---

## Option 1 · One-Click Blueprint on Render

1. Open [dashboard.render.com/blueprints](https://dashboard.render.com/blueprints) and select **`CodewithEvilxd/kodorun`**.
2. Render reads [`render.yaml`](../render.yaml) and provisions both `kodorun-manager` and `kodorun-proxy`.
3. Once deployed, set:
   - On `kodorun-manager`: `PROXIES=https://<your-proxy-url>`
   - On `kodorun-proxy`: `MANAGER_URL=https://<your-manager-url>`, `PUBLIC_URL=https://<your-proxy-url>`
   - Register the proxy inside Manager admin: `POST https://<manager-url>/v1/admin/add`.
4. Point custom domains **`manager.kodorun.dev`** & **`gateway.kodorun.dev`** (or paste your Render URLs directly inside the mobile app under **Settings -> Relay Server & Env**).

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

Put **Caddy** or **Nginx/Cloudflare** TLS in front of port `8899` (`manager.kodorun.dev`) and port `3000` (`gateway.kodorun.dev`), then add the proxy once via `https://manager.kodorun.dev` Admin UI (`POST /v1/admin/login` + `/v1/admin/add`).

---

## Option 3 · Instant Free Remote Test via Cloudflare Tunnel (Right from Your PC)

If you want to connect your phone over mobile data **without renting a cloud VPS yet**:

1. Start Manager (`8899`) + Proxy (`3000`) locally.
2. Expose both via `cloudflared` (already installed if `cloudflared --version` works):
   ```powershell
   cloudflared tunnel --url http://127.0.0.1:8899
   cloudflared tunnel --url http://127.0.0.1:3000
   ```
3. Paste those two `https://...trycloudflare.com` / `wss://...trycloudflare.com` URLs into **Settings -> Relay Server & Env** in the app and start `npx kodorun-cli` with matching `KODORUN_MANAGER_URL` / `KODORUN_PROXY_URL`.
