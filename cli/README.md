<div align="center">
  <h1>kodorun-cli</h1>
  <p>
    Encrypted Host Bridge CLI for <strong>KodoRun</strong> — pair any local repository with the KodoRun mobile IDE over X25519 + XChaCha20-Poly1305 E2EE.
  </p>
  <p>
    <a href="https://kodorun.vercel.app">Website</a> ·
    <a href="https://github.com/codewithevilxd/kodorun">GitHub</a> ·
    <a href="https://kodorun.vercel.app/#apk-download">Download Android APK</a>
  </p>
</div>

---

## Overview

`kodorun-cli` runs inside your project directory and bridges:

- **AI Coding Agents:** Claude Code, Codex CLI, OpenCode, Cursor Agent, Gemini CLI, and Antigravity
- **24fps Rust PTY Terminal (`kodorun-pty`):** Hardware-smooth shell streaming powered by `wezterm` internals
- **Sandboxed Filesystem & CodeMirror Sync:** File tree, search, read, write, and uploads scoped cleanly to `process.cwd()`
- **Git Integration & Diffs:** Status, stage, commit, pull, push, and branches
- **Localhost Port Forwarding:** Tunnel local web apps directly to the mobile preview & API inspector

All traffic between your phone and host CLI is end-to-end encrypted (`X25519` + `XChaCha20-Poly1305` via libsodium).

---

## Requirements

- **Node.js** `>= 18`
- **npm** / **npx**
- **KodoRun mobile app** ([Download APK](https://kodorun.vercel.app/#apk-download))

---

## Quickstart

Run inside any project directory you want to code on:

```bash
cd your-project
npx kodorun-cli
```

Scan the printed QR code (or type the pairing session code) inside the KodoRun app.

### Common Flags

```bash
npx kodorun-cli --help
npx kodorun-cli --new                  # Force a fresh session code instead of reusing cached session
npx kodorun-cli --debug                # Verbose CLI + AI backend logging
npx kodorun-cli --extra-ports 3000,5173
```

| Option | Description |
| --- | --- |
| `-h`, `--help` | Show CLI usage and flags |
| `-n`, `--new` | Issue a brand-new pairing code & QR |
| `-d`, `--debug` | Enable verbose bridge & AI provider logs |
| `--extra-ports` | Comma-separated localhost ports exposed for preview |

---

## Environment Variables (Optional)

Default endpoints connect to the public KodoRun cloud relay (`imaginative-communication-production-1235543a.up.railway.app` / `kodorun-production.up.railway.app`). Override cleanly when running a self-hosted Bun relay:

| Variable | Purpose |
| --- | --- |
| `KODORUN_PROXY_URL` | Custom WebSocket proxy relay URL (e.g. `http://127.0.0.1:3000`) |
| `KODORUN_MANAGER_URL` | Custom Manager control plane URL (e.g. `http://127.0.0.1:8899`) |
| `KODORUN_PTY_BIN` | Path override for a local compiled `kodorun-pty` binary |
| `KODORUN_SHELL` | Custom shell binary override (defaults to `$SHELL` or `$COMSPEC`) |
| `KODORUN_DEBUG` | Set `1` for debug logs |
| `KODORUN_DEBUG_AI` | Set `1` for verbose AI provider logs |

Session credentials are stored per workspace root under:

- **macOS:** `~/Library/Application Support/kodorun/config.json`
- **Windows:** `%APPDATA%\kodorun\config.json`
- **Linux:** `$XDG_CONFIG_HOME/kodorun/config.json` or `~/.config/kodorun/config.json`

---

## Local Build & Tests

```bash
npm install
npm run typecheck
npm test
npm run build
```

---

## License

MIT — **[codewithevilxd](https://github.com/codewithevilxd/kodorun)**
