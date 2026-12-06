<div align="center">
  <a href="https://kodorun.vercel.app">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="./docs/images/readme-hero-dark.png" />
      <source media="(prefers-color-scheme: light)" srcset="./docs/images/readme-hero-light.png" />
      <img alt="KodoRun — Code on your phone. Run on your machine." src="./docs/images/readme-hero-light.png" width="100%" />
    </picture>
  </a>

  <br />

  <h1>KodoRun</h1>
  <p>
    <strong>AI-Powered Mobile IDE &amp; Encrypted Remote Workstation Bridge</strong>
    <br />
    Drive Claude Code, Codex CLI, OpenCode, Cursor Agent, Gemini CLI, and Antigravity directly from your Android or iOS device — while all execution, Git, and files stay 100% local on your machine.
  </p>

  <p>
    <a href="https://kodorun.vercel.app">
      <img src="https://img.shields.io/badge/Website-kodorun.vercel.app-0055FF?style=for-the-badge&logo=vercel&logoColor=white" alt="Website" />
    </a>
    <a href="https://kodorun.vercel.app/downloads/kodorun-v1.0.10-arm64.apk">
      <img src="https://img.shields.io/badge/Android_APK-v1.0.10_(arm64--v8a)-138A3F?style=for-the-badge&logo=android&logoColor=white" alt="Android APK v1.0.10" />
    </a>
    <a href="https://github.com/codewithevilxd/kodorun">
      <img src="https://img.shields.io/badge/CLI-kodorun--cli_v0.1.126-0F172A?style=for-the-badge&logo=npm&logoColor=white" alt="CLI v0.1.126" />
    </a>
    <a href="./LICENSE">
      <img src="https://img.shields.io/badge/License-MIT-4F46E5?style=for-the-badge" alt="MIT License" />
    </a>
  </p>

  <p>
    <a href="https://kodorun.vercel.app">Live Site</a> ·
    <a href="#quickstart-under-30-seconds">Quickstart</a> ·
    <a href="#live-app-showcase">App Showcase</a> ·
    <a href="#v2-e2ee-architecture">Architecture</a> ·
    <a href="#self-hosting-the-relay">Self-Hosting</a> ·
    <a href="#monorepo-structure">Monorepo</a>
  </p>
</div>

---

## Why KodoRun?

Traditional mobile coding relies on fragile SSH sessions that drop packets, mangle ANSI cursor state in TUI apps, or force you to expose ports manually across routers. **KodoRun** replaces raw SSH with an encrypted, application-aware protocol designed specifically for mobile developers and local AI coding agents:

- **V2 End-to-End Encryption (X25519 + XChaCha20-Poly1305):** Every key exchange happens directly between your phone and host workstation using `libsodium`. The public Bun relay only routes authenticated opaque binary frames.
- **24fps Rust PTY Engine (`kodorun-pty`):** Built on `wezterm-term` and `portable-pty`, streaming compact dirty-cell screen diffs at 24fps so interactive tools (`claude`, `codex`, `vim`, `htop`, `npm`) render smoothly without terminal garbling.
- **Pure Apple iOS HIG Experience:** Continuous squircle cards, Liquid Glass floating navigation docks, spring-animated Apple `#34C759` pill switches, grouped settings, and CodeMirror 6 syntax highlighting across 15+ languages.
- **Local Execution, Zero Cloud Lock-In:** Your codebase never leaves your SSD. Switch seamlessly between Default Cloud endpoints and your own self-hosted Bun + SQLite relay right inside **Settings -> Relay Server & Env**.

---

## Live App Showcase

Captured directly from a physical Android device running signed release **`v1.0.10`** (`v1.0.x` UI) paired with a workstation over encrypted V2 transport:

<table>
  <tr>
    <td width="50%" align="center" valign="top">
      <img src="./website/public/images/app-shots/shot-01-pair-home.png" alt="Home & Pairing" width="94%" />
      <br />
      <strong>01 · iOS-Styled Home &amp; Instant Pairing</strong>
      <br />
      <sub>Adaptive sapphire glass fox emblem, Scan QR / Enter Code cards, runtime shortcuts, and live Relay preset badge.</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <img src="./website/public/images/app-shots/shot-02-ai-agents.png" alt="Live AI Agents & Session Drawer" width="94%" />
      <br />
      <strong>02 · Live AI Workspace &amp; Multi-Session Drawer</strong>
      <br />
      <sub>Prompt OpenCode, Claude, Codex &amp; Gemini with live streaming tool output and instant session switching in the Liquid Glass drawer.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top">
      <img src="./website/public/images/app-shots/shot-03-terminal-editor.png" alt="CodeMirror Editor & 24fps Rust PTY" width="94%" />
      <br />
      <strong>03 · CodeMirror 6 Editor &amp; 24fps Rust PTY</strong>
      <br />
      <sub>Edit TypeScript, Rust, Python, and configs directly on disk alongside a hardware-smooth terminal with <code>Esc</code>, <code>Tab</code>, <code>Ctrl</code>, and <code>Alt</code> accessory keys.</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <img src="./website/public/images/app-shots/shot-04-tools-guide.png" alt="In-App Step Guide, Tools & iOS Switches" width="94%" />
      <br />
      <strong>04 · Built-In Step Guide, Tools Dock &amp; iOS Toggles</strong>
      <br />
      <sub>Offline step-by-step usage guide, forwarded Localhost Ports, HTTP Inspector, Process Monitor, and Apple-style haptic switches.</sub>
    </td>
  </tr>
</table>

---

## Quickstart (Under 30 Seconds)

### Step 1 · Install KodoRun Mobile App

- **Android (`arm64-v8a`, Android 7.0+):** Download the signed APK directly from **[kodorun.vercel.app/#apk-download](https://kodorun.vercel.app/#apk-download)** or install over USB:
  ```bash
  curl -LO https://kodorun.vercel.app/downloads/kodorun-v1.0.10-arm64.apk
  adb install -r kodorun-v1.0.10-arm64.apk
  ```
- **Verify APK Checksum (SHA-256):**
  ```text
  File   : kodorun-v1.0.10-arm64.apk (95.1 MB / 99,707,479 bytes)
  Package: dev.kodorun.app (v1.0.10, versionCode 5)
  SHA-256: 16DB7D4E81140EDE9F4729DD6658F11D1E80553A946F29E12D2F69EDB025C644
  ```
- **iOS / Web / Expo Dev:**
  ```bash
  git clone https://github.com/codewithevilxd/kodorun
  cd kodorun/app && npm install && npx expo start
  ```

### Step 2 · Start the Host Bridge CLI Inside Any Repository

Run the Node.js host bridge inside the folder you want to expose:

```bash
cd your-project
npx kodorun-cli
```

*(If running from source prior to global npm publish: `cd cli && npm install && npm run build && node dist/index.js`)*

Useful CLI flags:

| Flag | Description |
| --- | --- |
| `-n`, `--new` | Generate a fresh 10-character session pairing code & QR |
| `-d`, `--debug` | Enable verbose CLI & AI backend trace logs |
| `--extra-ports 3000,5173` | Track additional localhost ports for mobile tunnel preview |
| `-h`, `--help` | Display CLI options and environment defaults |

### Step 3 · Pair & Start Coding

1. Open **KodoRun** on your phone and tap **Scan QR** or **Enter Code**.
2. Both devices complete an ephemeral **X25519 + XChaCha20-Poly1305** cryptographic handshake.
3. Switch tabs across **AI**, **Browser**, **Editor**, **Terminal**, **Git**, and **More Tools**.

---

## Supported AI Coding Agents & Runtimes

| Runtime | Provider | Capabilities in KodoRun |
| --- | --- | --- |
| **Claude Code** | Anthropic | Prompting, `@file` context, tool approvals, live streaming diffs |
| **Codex CLI** | OpenAI | App-server session streaming, reasoning tuning, repo execution |
| **OpenCode** | Local / Multi-model | Local & cloud models, interactive session switching |
| **Cursor Agent** | Cursor | Remote workstation task execution and diff inspection |
| **Gemini CLI** | Google AI | Full-context workspace streaming and code actions |
| **Antigravity** | Deepmind Agent | Task & artifact synchronized execution |

---

## V2 E2EE Architecture

```mermaid
flowchart LR
  App["Mobile / Web Client (app/)\nX25519 + libsodium AEAD\nLiquid Glass UI & CodeMirror 6"]
  Manager["Control Plane (server/manager/)\nBun + SQLite + JWT Admin\nSession Codes & Proxy Ring"]
  Proxy["Blind Relay (server/proxy/)\nBun Dual-Channel WebSocket\nZero Plaintext Visibility"]
  CLI["Host CLI Bridge (cli/)\nNode.js Sandboxed FS / Git\nAI Runtimes & Local Tunnels"]
  PTY["Rust Terminal (server/pty/)\nwezterm-term + portable-pty\n24fps Dirty-Cell JSON Lines"]

  App -- "1. Assemble Code / Ticket" --> Manager
  CLI -- "1. Register Session Ticket" --> Manager
  App <-- "2. L2 Binary Encrypted WS (XChaCha20-Poly1305)" --> Proxy
  Proxy <-- "2. Sealed Ciphertext Frames Only" --> CLI
  CLI <-- "3. Stdin / Stdout 24fps Diffs" --> PTY
```

- **Zero Server-Side Code Storage:** Source files, chat history, shell commands, and forwarded HTTP payloads stay encrypted end-to-end between `app/` and `cli/`.
- **USB ADB Reverse Development:** Run local servers and test directly on physical Android hardware over USB:
  ```bash
  adb reverse tcp:8899 tcp:8899
  adb reverse tcp:3000 tcp:3000
  ```
  Then pick **`USB / Local (adb reverse)`** under **Settings -> Relay Server & Env** inside the app.

---

## Monorepo Structure

```text
kodorun/
├── app/                      # Expo + React Native iOS/Android/Web mobile IDE
│   ├── app/                  # Expo Router screens (Home, Onboarding, Help, Settings)
│   ├── src/
│   │   ├── components/       # KodoRunLogo, IosSwitch, Header, DrawerContent, PluginBottomBar
│   │   ├── lib/              # env.ts (.env + dynamic relay overrides), E2EE V2 transport, storage
│   │   └── plugins/          # Core & Extra plugins (AI, Browser, Editor, Terminal, Git, HTTP, Ports, Monitor)
│   ├── assets/               # App icons, onboarding illustrations & Google font packs
│   └── android/              # Native Android Gradle project, network_security_config & release keystore config
├── cli/                      # Node.js / TypeScript Host CLI (kodorun-cli)
├── server/
│   ├── manager/              # Bun + SQLite session control plane, fleet ring & admin dashboard
│   ├── proxy/                # Bun WebSocket V2 binary relay & TCP/HTTP tunnel forwarder
│   └── pty/                  # Rust pseudo-terminal binary powered by wezterm internals
├── website/                  # Next.js 16 + Tailwind v4 landing showcase, docs & APK distribution
├── docs/                     # Design system, plugin UI guide & README showcase banners
├── Makefile                  # Unified typecheck, test, build & lint automation
└── README.md
```

### Supported Mobile UI Languages (22)

`en`, `zh`, `ja`, `ko`, `es`, `pt`, `de`, `fr`, `vi`, `ru`, `id`, `pl`, `tr`, `it`, `nl`, `sv`, `uk`, `fi`, `zh-TW`, `tw`, `ms`, `es-MX`

---

## Self-Hosting the Relay

Deploy your own private control plane and relay with [Bun](https://bun.sh):

```bash
# 1. Start the Manager Control Plane (default port 8899)
cd server/manager
bun install
MANAGER_ADMIN_PASSWORD="change-me-strong-password" \
PROXIES="http://127.0.0.1:3000" \
bun run src/index.ts

# 2. Start the WebSocket Proxy Relay (default port 3000)
cd server/proxy
bun install
PUBLIC_URL="https://relay.yourdomain.com" \
MANAGER_URL="https://manager.yourdomain.com" \
PROXY_PASSWORD="change-me-proxy-secret" \
bun run src/index.ts
```

Register your proxy via `/v1/admin/login` + `/v1/admin/add`, point `KODORUN_MANAGER_URL` / `KODORUN_PROXY_URL` on the CLI, and enter your endpoints inside the mobile app under **Settings -> Relay Server & Env**.

---

## Development & Verification Commands

```bash
# Install dependencies across workspace
make install

# Run TypeScript checks across app, cli, manager & proxy
make typecheck

# Run JS/TS & Rust PTY test suites
make test

# Lint Expo client
make lint

# Build CLI & release Rust PTY binary
make build
```

For the Next.js website (`website/`):

```bash
cd website
npm install
npm run typecheck && npm run lint && npm run build
```

---

## Security & Secrets Hygiene

- Dedicated Android release signing files (`app/android/app/kodorun-release.jks`, `app/android/keystore.properties`) and `.env` configurations are excluded via `.gitignore`.
- Public traffic enforces HTTPS/WSS (`network_security_config.xml` sets `cleartextTrafficPermitted="false"` for all external hosts, permitting HTTP only on `localhost`, `127.0.0.1`, and `10.0.2.2`).
- Download integrity is verifiable via the published SHA-256 checksum on [`kodorun.vercel.app`](https://kodorun.vercel.app).

---

## License

MIT License — Copyright (c) 2026 **[codewithevilxd](https://github.com/codewithevilxd/kodorun)**. See [LICENSE](./LICENSE) for full terms.
