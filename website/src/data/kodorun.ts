export const KODORUN_PRODUCT = {
  name: "KodoRun",
  domain: "kodorun.vercel.app",
  siteUrl: "https://kodorun.vercel.app",
  tagline: "Code on your phone. Run on your machine.",
  cliCommand: "npx kodorun-cli",
  relayHost: "imaginative-communication-production-1235543a.up.railway.app",
  githubUrl: "https://github.com/codewithevilxd/kodorun",
  license: "MIT",
  languagesCount: 22,
} as const;

export const SUPPORTED_AGENTS = [
  {
    id: "claude",
    name: "Claude Code",
    badge: "Anthropic CLI",
    status: "Native PTY & Thread Stream",
  },
  {
    id: "codex",
    name: "Codex",
    badge: "OpenAI Agent",
    status: "Sandbox & Diff Sync",
  },
  {
    id: "opencode",
    name: "OpenCode",
    badge: "Terminal Agent",
    status: "Multi-provider TUI",
  },
  {
    id: "cursor",
    name: "Cursor",
    badge: "Agent CLI",
    status: "Workspace Sync",
  },
  {
    id: "gemini",
    name: "Gemini CLI",
    badge: "Google AI",
    status: "Full Context Stream",
  },
  {
    id: "antigravity",
    name: "Antigravity",
    badge: "Deepmind Agent",
    status: "Task & Artifact Sync",
  },
] as const;

export interface WorkflowChapter {
  index: string;
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  description: string;
  bullets: string[];
  kubaiIcon: "shield-check" | "bot" | "terminal" | "git-branch";
  stickerKey: "lightning" | "keyboard" | "crt" | "diamond";
}

export const WORKFLOW_CHAPTERS: WorkflowChapter[] = [
  {
    index: "01",
    id: "e2ee-relay",
    eyebrow: "V2 End-to-End Encrypted Bridge",
    title: "Your machine stays yours. Keys never leave your device.",
    subtitle: "X25519 + XChaCha20-Poly1305 (libsodium)",
    description:
      "Start npx kodorun-cli in any repository. Pair with your phone using a 6-character session code or QR scan. The Bun relay forwards opaque ciphertexts without ever seeing prompts, tokens, or files.",
    bullets: [
      "Zero manual SSH keys, Tailscale setups, or router port-forwarding",
      "Ephemeral session ticket verification via Manager SQLite control plane",
      "Dual-channel WebSocket relay handles control frames and high-rate streams",
    ],
    kubaiIcon: "shield-check",
    stickerKey: "lightning",
  },
  {
    index: "02",
    id: "agent-control",
    eyebrow: "AI Agent Control Center",
    title: "Drive Claude, Codex, Gemini, Cursor & Antigravity from anywhere.",
    subtitle: "Universal Agent Orchestration",
    description:
      "Review agent tool calls, approve file writes, switch models mid-task, and inspect live diffs right from your pocket while compilation and test runners execute at full native CPU speed back on your workstation.",
    bullets: [
      "Switch cleanly between local agent CLIs without losing session state",
      "Real-time file tree tracking and syntax-highlighted patch previews",
      "Background notifications when long builds or test suites wrap up",
    ],
    kubaiIcon: "bot",
    stickerKey: "keyboard",
  },
  {
    index: "03",
    id: "rust-pty",
    eyebrow: "24fps Rust Pseudo-Terminal",
    title: "A native wezterm-powered PTY engineered for touch screens.",
    subtitle: "server/pty · JSON-line dirty cell diffs",
    description:
      "Ordinary mobile SSH breaks under fast TUI output or Vim splits. KodoRun renders terminal buffers natively inside a Rust binary using wezterm core, shipping compact 24fps dirty cell diffs instead of raw ANSI chaos.",
    bullets: [
      "Zero scrollback jitter even during noisy bundler or compiler logs",
      "Custom mobile keybar with Ctrl, Alt, Tab, Esc, and arrow gestures",
      "Full resize negotiation synced dynamically across phone and desktop",
    ],
    kubaiIcon: "terminal",
    stickerKey: "crt",
  },
  {
    index: "04",
    id: "ide-tooling",
    eyebrow: "Editor, Git, Ports & HTTP Inspector",
    title: "Complete remote IDE workflow built right into one thin client.",
    subtitle: "CodeMirror + Git + Localhost Tunnel",
    description:
      "Browse files, edit code with mobile CodeMirror bundles, stage hunks, write commits, monitor host CPU and RAM telemetry, and inspect live localhost API traffic—all in a single encrypted connection.",
    bullets: [
      "Interactive Git staging, branch switching, commit creation & push/pull",
      "One-tap localhost port forwarding & live HTTP request/response inspector",
      "22 UI localizations across iOS, Android, Web, and macOS/Windows Desktop",
    ],
    kubaiIcon: "git-branch",
    stickerKey: "diamond",
  },
];

export interface ArchitectureNode {
  id: string;
  step: string;
  label: string;
  runtime: string;
  summary: string;
  protocol: string;
  metrics: { label: string; value: string }[];
  kubaiIcon: "smartphone" | "lock-keyhole" | "server" | "laptop" | "cpu";
}

export const ARCHITECTURE_NODES: ArchitectureNode[] = [
  {
    id: "client",
    step: "01",
    label: "Mobile & Web Client",
    runtime: "app/ · Expo & React Native",
    summary:
      "Fast thin rendering client for iOS, Android, and browsers with CodeMirror editor, Git view, HTTP inspector, and 22 languages.",
    protocol: "Expo Router + WebSocket V2",
    metrics: [
      { label: "Locales", value: "22 langs" },
      { label: "Targets", value: "iOS / Android / Web" },
    ],
    kubaiIcon: "smartphone",
  },
  {
    id: "crypto",
    step: "02",
    label: "Client-Side E2EE",
    runtime: "libsodium V2 XChaCha20",
    summary:
      "Every terminal keystroke, prompt, file diff, and HTTP header is encrypted before touching the wire. Session secrets stay on your paired devices.",
    protocol: "X25519 + XChaCha20-Poly1305",
    metrics: [
      { label: "Relay Visibility", value: "0 bytes plaintext" },
      { label: "Pairing", value: "QR / 6-char code" },
    ],
    kubaiIcon: "lock-keyhole",
  },
  {
    id: "relay",
    step: "03",
    label: "Manager & Proxy Relay",
    runtime: "server/{manager,proxy} · Bun",
    summary:
      "SQLite-backed session coordinator issues short-lived WebSocket tickets while the Bun dual-channel relay bridges encrypted traffic across NATs.",
    protocol: "WSS Gateway + JWT Tickets",
    metrics: [
      { label: "Default Relay", value: "Railway Cloud (WSS)" },
      { label: "Self-Host", value: "Single Bun runtime" },
    ],
    kubaiIcon: "server",
  },
  {
    id: "cli",
    step: "04",
    label: "Host CLI Bridge",
    runtime: "cli/ · npx kodorun-cli",
    summary:
      "Runs directly inside your workspace folder, executing filesystem read/write/grep, Git commands, port forwarding, and host process management.",
    protocol: "Node.js Bridge Worker",
    metrics: [
      { label: "Boot Command", value: "npx kodorun-cli" },
      { label: "File Ops", value: "grep / read / write" },
    ],
    kubaiIcon: "laptop",
  },
  {
    id: "pty",
    step: "05",
    label: "Native Rust PTY",
    runtime: "server/pty · Rust + wezterm",
    summary:
      "Renders ANSI sequences into virtual terminal cells natively on host and emits compact dirty-cell JSON patches at 24fps.",
    protocol: "stdin / stdout JSON-Lines",
    metrics: [
      { label: "Frame Cadence", value: "24fps dirty diffs" },
      { label: "Engine", value: "wezterm core" },
    ],
    kubaiIcon: "cpu",
  },
];

export const LANGUAGES_SAMPLE = [
  "English",
  "日本語",
  "한국어",
  "中文",
  "Español",
  "Português",
  "Deutsch",
  "Français",
  "Tiếng Việt",
  "Русский",
  "Bahasa Indonesia",
  "Polski",
  "Türkçe",
  "Italiano",
  "Nederlands",
  "Svenska",
  "Українська",
  "Suomi",
] as const;

export const ANDROID_APK = {
  version: "1.0.10",
  versionCode: 5,
  packageId: "dev.kodorun.app",
  arch: "arm64-v8a",
  minAndroid: "Android 7.0+ (API 24)",
  fileName: "kodorun-v1.0.10-arm64.apk",
  href: "/downloads/kodorun-v1.0.10-arm64.apk",
  sizeLabel: "95.1 MB",
  sha256: "16DB7D4E81140EDE9F4729DD6658F11D1E80553A946F29E12D2F69EDB025C644",
} as const;

export const HOW_TO_USE_STEPS = [
  {
    step: "01",
    title: "Download & Install Android APK",
    summary:
      "Download the signed arm64-v8a APK directly onto your phone (or push via USB with adb install -r) and open KodoRun.",
    command: "adb install -r kodorun-v1.0.10-arm64.apk",
    note: "Enable 'Install unknown apps' once for your browser or Files app on Android.",
  },
  {
    step: "02",
    title: "Start Host CLI inside your repo",
    summary:
      "On your laptop or desktop inside any project folder, run the Node.js CLI bridge. It launches kodorun-pty and prints a QR code + 6-char pairing code.",
    command: "cd your-project && npx kodorun-cli",
    note: "Use npx kodorun-cli -n whenever you want to force a fresh pairing QR code.",
  },
  {
    step: "03",
    title: "Scan QR or Enter Code in App",
    summary:
      "Tap Scan QR or Enter Code on KodoRun Home. Both devices establish an X25519 key agreement and XChaCha20-Poly1305 encrypted WebSocket tunnel.",
    command: "kodorun://connect?code=84K-9M2",
    note: "Running a private self-hosted relay? Open Settings -> Relay & Env Server in the app.",
  },
  {
    step: "04",
    title: "Drive AI Agents, Terminal & Git",
    summary:
      "Switch workspace tabs to prompt Claude Code, Codex, OpenCode, Cursor, Gemini, or Antigravity, edit files with CodeMirror, approve diffs, and run shell builds at 24fps.",
    command: "claude / codex / gemini / git status",
    note: "Every file write, test command, and Git commit runs natively on your workstation disk.",
  },
  {
    step: "05",
    title: "Preview Localhost Ports & Resume",
    summary:
      "Track dev server ports directly in the app browser inspector and tap any saved host under Recent Workspaces to reattach in one tap.",
    command: "npx kodorun-cli --extra-ports 3000,5173",
    note: "Zero repository source code is stored in the relay; revoke saved sessions anytime.",
  },
  {
    step: "06",
    title: "Self-Host Relay & Custom .env",
    summary:
      "Want full private control? Run server/manager and server/proxy with Bun and switch endpoints live under Settings -> Relay & Env Server.",
    command: "adb reverse tcp:8899 tcp:8899 && adb reverse tcp:3000 tcp:3000",
    note: "Test over USB directly or enter your own HTTPS Manager and WSS Gateway URL without rebuilding.",
  },
] as const;

export const INSTALL_METHODS = [
  {
    id: "cli",
    label: "Host CLI",
    tag: "Recommended",
    command: "npx kodorun-cli",
    altCommand: "npx kodorun-cli --cwd ./my-project",
    notes:
      "Starts the encrypted host bridge in your current project, downloads or boots kodorun-pty, and displays a 6-character pairing code and QR.",
  },
  {
    id: "app",
    label: "Android APK & Expo",
    tag: "Android / iOS / Web",
    command: "curl -LO https://kodorun.vercel.app/downloads/kodorun-v1.0.10-arm64.apk",
    altCommand: "git clone https://github.com/codewithevilxd/kodorun && cd app && npx expo start",
    notes:
      "Install the signed release Android APK directly on arm64 phones, or run Expo locally for iOS/Web with prebuilt CodeMirror editor bundles.",
  },
  {
    id: "selfhost",
    label: "Self-Host Relay",
    tag: "Bun + SQLite",
    command: "cd server/manager && bun run dev\ncd server/proxy && bun run dev",
    altCommand: "KODORUN_GATEWAY=https://your-relay.internal npx kodorun-cli",
    notes:
      "Run your own private Manager control plane and Proxy WebSocket relay on any VPS, tailnet, or configure Settings -> Relay Server right in the APK.",
  },
  {
    id: "dev",
    label: "Monorepo Checks",
    tag: "Makefile",
    command: "make typecheck && make test && make build",
    altCommand: "make lint",
    notes:
      "Runs TypeScript verification across app, cli, manager, and proxy plus Rust crate tests for kodorun-pty in one unified command.",
  },
] as const;

export const APP_SHOWCASE_SHOTS = [
  {
    id: "pair-home",
    step: "01",
    label: "Home & Pairing",
    eyebrow: "STEP 01 · LAUNCH & PAIR",
    title: "Open KodoRun. Scan QR or enter code.",
    caption:
      "Boot the Host CLI inside your project folder, tap Scan QR or Enter Code from the iOS-styled Home screen, and complete an X25519 + XChaCha20-Poly1305 encrypted handshake in seconds.",
    command: "$ npx kodorun-cli",
    highlights: [
      {
        title: "Transparent Vector Logo",
        body: "Adaptive sapphire glass squircle emblem tailored for both Light and OLED Dark themes.",
      },
      {
        title: "Live Relay .env Preset",
        body: "Switch between Default Cloud and private self-hosted Relay endpoints right from Home.",
      },
    ],
    imageSrc: "/images/app-shots/shot-01-pair-home.png",
    alt: "KodoRun mobile app Home screen in Titanium iPhone bezel showing transparent vector logo, Scan QR and Enter Code buttons, and supported AI runtimes",
  },
  {
    id: "ai-agents",
    step: "02",
    label: "AI Agents & Drawer",
    eyebrow: "STEP 02 · LIVE AI WORKSPACE",
    title: "Drive AI coding agents from your pocket.",
    caption:
      "Prompt OpenCode, Claude Code, Codex, Gemini CLI, and Cursor directly inside your repository while watching live tool output and switching sessions in the Liquid Glass drawer.",
    command: "$ claude / codex / opencode",
    highlights: [
      {
        title: "Liquid Glass Navigation",
        body: "Switch effortlessly between AI, Browser, Editor, Terminal, Git diffs, and Tools dock.",
      },
      {
        title: "Multi-Session Drawer",
        body: "Jump between active AI conversations and live shell threads with zero dropped state.",
      },
    ],
    imageSrc: "/images/app-shots/shot-02-ai-agents.png",
    alt: "KodoRun mobile workspace showing live OpenCode AI chat alongside active multi-session navigation drawer",
  },
  {
    id: "code-pty",
    step: "03",
    label: "Editor & 24fps PTY",
    eyebrow: "STEP 03 · CODE & TERMINAL",
    title: "Syntax-highlighted editor + 24fps Rust PTY.",
    caption:
      "Inspect and edit TypeScript files in CodeMirror straight from disk, or run full interactive builds and CLI tools inside the dedicated wezterm 24fps Rust PTY terminal.",
    command: "$ npm run build && git status",
    highlights: [
      {
        title: "24fps Dirty-Cell Streaming",
        body: "Dedicated Esc, Tab, Ctrl, and Alt accessory keys built for fast mobile shell workflows.",
      },
      {
        title: "CodeMirror Multi-Tab",
        body: "Browse folders via File Explorer and open syntax-highlighted source files natively.",
      },
    ],
    imageSrc: "/images/app-shots/shot-03-terminal-editor.png",
    alt: "KodoRun CodeMirror TypeScript editor alongside live 24fps Rust PTY terminal session",
  },
  {
    id: "tools-guide",
    step: "04",
    label: "Tools & Step Guide",
    eyebrow: "STEP 04 · COMPLETE DEV SUITE",
    title: "Every developer tool framed in pure iOS glass.",
    caption:
      "Access forwarded localhost ports, live PID processes, HTTP inspector, built-in offline step-by-step guide, and haptic Apple-style settings toggles across every screen.",
    command: "$ adb install -r kodorun-v1.0.10-arm64.apk",
    highlights: [
      {
        title: "In-App Step-by-Step Guide",
        body: "Copy-ready CLI instructions and troubleshooting built directly into Settings and Home.",
      },
      {
        title: "Apple HIG Controls",
        body: "Grouped iOS surfaces, continuous squircles, and spring-animated #34C759 toggles.",
      },
    ],
    imageSrc: "/images/app-shots/shot-04-tools-guide.png",
    alt: "KodoRun in-app Help Guide, More Tools launcher grid, and Keep App Awake iOS toggle switch",
  },
] as const;

export const FAQ_ITEMS = [
  {
    q: "Does KodoRun run AI models or store my code in the cloud?",
    a: "No. All AI coding agents (Claude Code, Codex, OpenCode, Cursor, Gemini CLI, Antigravity), file edits, Git commands, and terminals run locally on your workstation via npx kodorun-cli. The relay only forwards end-to-end encrypted payloads.",
  },
  {
    q: "How is V2 End-to-End Encryption secured?",
    a: "When you scan the pairing QR or enter the session code, your mobile app and CLI perform an X25519 key agreement using libsodium. Prompts, file contents, PTY frames, and forwarded localhost HTTP bodies are sealed with XChaCha20-Poly1305 AEAD in L2 binary frames before transmission.",
  },
  {
    q: "Why does KodoRun ship a dedicated Rust PTY (kodorun-pty)?",
    a: "Raw SSH ANSI streams often lag or corrupt cursor positions over mobile connections when TUI tools like Claude Code, Vim, or htop redraw rapidly. kodorun-pty uses wezterm internals on the host to compute dirty screen cell diffs at a steady 24fps over JSON lines.",
  },
  {
    q: "Can I self-host the relay server on my own domain?",
    a: "Yes. server/manager (Bun + SQLite) and server/proxy (Bun WebSocket relay) are completely open source under MIT. Point KODORUN_GATEWAY to your own host and your data never touches any public relay.",
  },
  {
    q: "Which mobile and desktop platforms are supported?",
    a: "The client runs on iOS, Android, macOS, Windows, and modern web browsers via Expo + React Native. The host CLI runs on macOS, Linux, and Windows with Node.js.",
  },
] as const;
