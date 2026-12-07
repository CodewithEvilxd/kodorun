export interface PocketShotAnnotation {
  label: string;
  sourceRef: string;
  detail: string;
}

export interface PocketShot {
  id: string;
  src: string;
  title: string;
  shortLabel: string;
  caption: string;
  badge: string;
  pairId?: string;
  annotations?: readonly PocketShotAnnotation[];
}

export interface PocketCapability {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  detail: string;
}

export interface AppComparisonRow {
  feature: string;
  kodorun: string;
  kodopocket: string;
}

export interface PocketSupportedEngine {
  id: string;
  name: string;
  tiers: string;
  authMethods: string;
  description: string;
  accentHex: string;
  badge: string;
}

export const KODOPOCKET_PRODUCT = {
  name: "KodoPocket",
  shortName: "KodoPocket",
  tagline: "Standalone On-Device AI Coding App",
  headline: "Full Ubuntu 24.04 + OpenCode right inside your pocket.",
  subheadline:
    "No laptop, no SSH server setup, and zero cloud roundtrips. KodoPocket boots an isolated Ubuntu 24.04 workspace inside Android and wraps it in an Apple iOS 26 Glisse Liquid Glass interface.",
  packageName: "dev.kodorun.pocket",
  version: "1.1.0",
  versionCode: 2,
  arch: "arm64-v8a",
  minSdk: "Android 8.0+ (API 26)",
  targetSdk: "API 28 (proot execve)",
  bytes: 5224102,
  sizeLabel: "4.98 MB",
  sha256: "C163EBFC0C58B960F85D554565E3DD3349756CF8546FE6A8E743B2CB6F59D2BD",
  apkHref: "/downloads/kodopocket-v1.1.0-arm64.apk",
  manifestHref: "/pocket-version.json",
  iconPath: "/images/kodopocket-icon.png",
  githubUrl: "https://github.com/CodewithEvilxd/kodorun",
} as const;

export const KODOPOCKET_SHOTS: PocketShot[] = [
  {
    id: "home-dark",
    src: "/images/pocket-shots/home-dark.png",
    title: "Calm Workspace & Liquid Dock",
    shortLabel: "Home · Dark",
    caption:
      "Obsidian dark workspace with Pocket Fox mascot, twin Liquid Glass top pills (model switcher + stealth toggle), inline ~/work selector, starter actions card, and floating KodoRun bottom dock.",
    badge: "Obsidian · Home",
    pairId: "home-light",
    annotations: [
      { label: "Twin Header Capsules", sourceRef: "Components.kt", detail: "Floating drawer orb + model/stealth toggle matching KodoRun Header." },
      { label: "Quick-Start Card", sourceRef: "HomeScreen.kt", detail: "Single 3-row grouped Glass card for build fixes, exploration, preview, or resume." },
      { label: "Floating Bottom Dock", sourceRef: "TabBar.kt", detail: "Expanded sliding active-lens capsule + detached Workspace Tools button." },
      { label: "Local Runtime Heartbeat", sourceRef: "ServerService.kt", detail: "Sticky foreground watchdog keeping Ubuntu + OpenCode live." },
    ],
  },
  {
    id: "hub-dark",
    src: "/images/pocket-shots/hub-dark.png",
    title: "AI Agents & Multi-Account Hub",
    shortLabel: "Agents · Dark",
    caption:
      "Unified subscription manager & multi-account switcher for ChatGPT Go/Plus/Pro, Google Gemini, Antigravity, Anthropic Claude & GitHub Copilot.",
    badge: "Obsidian · Vault",
    pairId: "hub-light",
    annotations: [
      { label: "Subscription Tier Pills", sourceRef: "AgentAccounts.kt", detail: "Detects OAuth vs direct console API key credentials cleanly." },
      { label: "Vault Deduplication", sourceRef: "credentialIdentity()", detail: "Prevents duplicate entries when rotating Personal / Work accounts." },
    ],
  },
  {
    id: "connect-openai",
    src: "/images/pocket-shots/connect-openai.png",
    title: "Browser, Device & Key Sign-In",
    shortLabel: "OAuth Flow",
    caption:
      "Native Glisse OAuth sheet for ChatGPT Go ($8/₹399), Plus, and Pro using loopback 127.0.0.1:1455 PKCE callback capture.",
    badge: "OAuth · :1455",
    annotations: [
      { label: "Tier Selector Sheet", sourceRef: "ConnectSheet.kt", detail: "Supports ChatGPT Go, Plus, Pro, or sk-... API key paste." },
      { label: "Loopback PKCE Redirect", sourceRef: "127.0.0.1:1455", detail: "Captures browser login token and writes auth.json atomically." },
    ],
  },
  {
    id: "runtime-dark",
    src: "/images/pocket-shots/runtime-dark.png",
    title: "Ubuntu 24.04 PRoot Runtime",
    shortLabel: "Runtime · PRoot",
    caption:
      "In-app OpenCode v1.19.4 process supervisor on 127.0.0.1:4096 with CPU WakeLock toggle and automatic PROOT_NO_SECCOMP guard.",
    badge: "PRoot · :4096",
    annotations: [
      { label: "ServerService Supervisor", sourceRef: "ServerService.kt", detail: "START_STICKY foreground service with 15s watchdog health checks." },
      { label: "Seccomp Compatibility", sourceRef: "ProotCommand.kt", detail: "One-tap fallback toggle for strict Android vendor kernels." },
    ],
  },
  {
    id: "drawer-dark",
    src: "/images/pocket-shots/drawer-dark.png",
    title: "Workspace, Skills & Pocket Fox",
    shortLabel: "Nav Drawer",
    caption:
      "Quick sidebar access to cloned Projects, Artifacts, Scheduled Tasks, Remote KodoRun Devices, Skills, Sub-agents, and Memory.",
    badge: "Obsidian · Drawer",
    annotations: [
      { label: "Live Ubuntu Status Banner", sourceRef: "RuntimeController.kt", detail: "Shows active Ubuntu 24.04 + OpenCode 1.19.4 loopback heartbeat." },
      { label: "Remote Target Switcher", sourceRef: "OpenCodeApi.kt", detail: "Pair out to remote LAN laptops or stay 100% local in PRoot." },
    ],
  },
  {
    id: "home-light",
    src: "/images/pocket-shots/home-light.png",
    title: "Glisse Paper Light Mode",
    shortLabel: "Home · Paper",
    caption:
      "Crisp Paper Light (#F2F2F7) drafting grid with translucent iOS 26 Liquid Glass pills, high-contrast ink, and live session history.",
    badge: "Paper · Home",
    pairId: "home-dark",
    annotations: [
      { label: "Drafting Grid Surface", sourceRef: "Glisse.Light", detail: "High-key daytime legibility calibrated with 95% white specular rims." },
      { label: "Session History Cards", sourceRef: "EventHub.kt", detail: "Real-time /global/event SSE stream syncs every workspace turn." },
    ],
  },
  {
    id: "hub-light",
    src: "/images/pocket-shots/hub-light.png",
    title: "Paper Light Multi-Account UI",
    shortLabel: "Agents · Paper",
    caption:
      "Grouped iOS 26 cards with Cobalt readiness badges, instant ChatGPT/Gemini switching, and clean tier indicators.",
    badge: "Paper · Vault",
    pairId: "hub-dark",
    annotations: [
      { label: "Multi-Account Stack", sourceRef: "Vault.kt", detail: "Backed up in files/vault/ so auth survives Reset Runtime." },
      { label: "Active Model Bar", sourceRef: "OpenCodeApi.kt", detail: "Instant model switch across free Big Pickle, GPT, Gemini, and Claude." },
    ],
  },
  {
    id: "settings-light",
    src: "/images/pocket-shots/settings-light.png",
    title: "Settings, Billing & Connectors",
    shortLabel: "Settings · Light",
    caption:
      "Manage OpenCode Free / Go status, GitHub Device Flow identity, persistent Memory rules (AGENTS.md), and PhoneBridge MCP tools.",
    badge: "Paper · Settings",
    annotations: [
      { label: "Persistent AGENTS.md", sourceRef: "RuntimePaths.kt", detail: "Writes custom coding instructions directly to /root/.config/opencode/." },
      { label: "Phone MCP Connectors", sourceRef: "PhoneBridge.kt", detail: "Configures 127.0.0.1:4097 hardware & local web preview bridge." },
    ],
  },
];

export const POCKET_SUPPORTED_ENGINES: PocketSupportedEngine[] = [
  {
    id: "openai",
    name: "OpenAI · ChatGPT",
    tiers: "Go · Plus · Pro · API",
    authMethods: "In-App Custom Tab OAuth (:1455) · Device Code · sk-...",
    description: "Sign in directly with your ChatGPT Go ($8/₹399), Plus, or Pro subscription via built-in Codex OAuth or paste an OpenAI API key.",
    accentHex: "#10A37F",
    badge: "ChatGPT Go / Plus / Pro",
  },
  {
    id: "gemini",
    name: "Google Gemini",
    tiers: "Pro / Ultra / Studio",
    authMethods: "Google OAuth Plugin · AI Studio AIza... key",
    description: "Enable 1-tap Gemini OAuth via opencode-gemini-auth to use Gemini Pro/Ultra subscriptions or plug in an AI Studio key.",
    accentHex: "#4285F4",
    badge: "Pro / Ultra + Studio",
  },
  {
    id: "antigravity",
    name: "Google Antigravity",
    tiers: "Google OAuth · Multi-Account",
    authMethods: "opencode-antigravity-auth · Vault Switching",
    description: "Run Gemini 3 and Antigravity Claude models straight from your phone with multi-account Vault rotation.",
    accentHex: "#0055FF",
    badge: "Antigravity Plugin",
  },
  {
    id: "anthropic",
    name: "Anthropic Claude",
    tiers: "Pro / Max / API",
    authMethods: "opencode-anthropic-auth · sk-ant-... key",
    description: "Connect Claude Sonnet & Opus via direct API keys or install opencode-anthropic-auth for Claude Pro / Max OAuth login.",
    accentHex: "#D97757",
    badge: "Pro / Max + API",
  },
  {
    id: "copilot",
    name: "GitHub Copilot",
    tiers: "Free / Pro / Business",
    authMethods: "1-Tap GitHub Device Code OAuth",
    description: "Authorize your GitHub Copilot subscription via Device Code with instant model activation inside OpenCode.",
    accentHex: "#8B5CF6",
    badge: "Device Code OAuth",
  },
  {
    id: "opencode",
    name: "OpenCode Zen & 50+ Gateways",
    tiers: "Free / Go / Local",
    authMethods: "OpenCode · DeepSeek · OpenRouter · Groq · Ollama",
    description: "Zero-config OpenCode models out of the box plus 50+ cloud gateways and local Ollama / LM Studio endpoints.",
    accentHex: "#0055FF",
    badge: "50+ Providers",
  },
];

export const KODOPOCKET_CAPABILITIES: PocketCapability[] = [
  {
    id: "proot",
    eyebrow: "01 · Zero PC Dependency",
    title: "Ubuntu 24.04 proot runs directly on your phone.",
    description:
      "Targeted specifically at API 28 so Android permits executing downloaded binaries from the app data sandbox—just like Termux—while running OpenCode locally on 127.0.0.1:4096.",
    detail: "Ubuntu 24.04 + proot + OpenCode",
  },
  {
    id: "glisse",
    eyebrow: "02 · Apple iOS 26 Liquid Glass",
    title: "Crafted with Glisse glass materials & spring tabs.",
    description:
      "Translucent frosted surfaces, crisp rim hairlines, floating capsule composers, squircle badges, and adaptive Obsidian Dark + Paper Light palettes modeled directly after Glisse.",
    detail: "Obsidian #0A0B0E / Paper #F2F2F7",
  },
  {
    id: "github",
    eyebrow: "03 · Pocket Git & Code Deck",
    title: "Clone GitHub repos, run tests, and inspect diffs on the move.",
    description:
      "One-tap Command Deck shortcuts for Fix & Build, Explore Code, Live Preview on localhost, and direct GitHub cloning into ~/work without leaving the chat thread.",
    detail: "Git status + localhost preview",
  },
  {
    id: "dual",
    eyebrow: "04 · Standalone First, Remote Ready",
    title: "Work offline on-device or connect out to your workstations.",
    description:
      "Runs standalone with zero laptop awake, and can also switch seamlessly to remote endpoints inside the workspace picker whenever you do want desktop horsepower.",
    detail: "Separate APK: dev.kodorun.pocket",
  },
];

export const KODORUN_VS_KODOPOCKET: AppComparisonRow[] = [
  {
    feature: "PC / Mac Required?",
    kodorun: "Yes — bridges into CLIs running on your desktop or server",
    kodopocket: "No — runs Ubuntu 24.04 + OpenCode natively on Android",
  },
  {
    feature: "Supported AI Engines",
    kodorun: "Claude Code, Codex CLI, Cursor Agent, Gemini CLI, Antigravity",
    kodopocket:
      "ChatGPT Go/Plus/Pro, Gemini Pro/Ultra, Antigravity, Claude Pro/Max, Copilot & 50+ APIs",
  },
  {
    feature: "Where Execution Happens",
    kodorun: "Host machine CPU/RAM at full speed",
    kodopocket: "Phone sandbox (arm64-v8a Ubuntu proot on 127.0.0.1:4096)",
  },
  {
    feature: "UI System & Aesthetic",
    kodorun: "Expo + React Native mobile IDE & 24fps Rust wezterm PTY",
    kodopocket: "Native Jetpack Compose styled with Apple iOS 26 Glisse Liquid Glass",
  },
  {
    feature: "Android Package ID",
    kodorun: "dev.kodorun.app",
    kodopocket: "dev.kodorun.pocket",
  },
  {
    feature: "Best Used For",
    kodorun: "Controlling heavyweight desktop builds, browsers & local workspaces",
    kodopocket: "Coding anywhere with zero laptop, offline proot tools & quick repos",
  },
];
