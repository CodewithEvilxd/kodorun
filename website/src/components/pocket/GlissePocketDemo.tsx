"use client";

import "glisse/styles.css";

import { useEffect, useState } from "react";
import {
  Button,
  Glass,
  Progress,
  SearchField,
  SegmentedControl,
  Switch,
  TabBar,
} from "glisse";

import {
  AntigravityBrandIcon,
  ClaudeBrandIcon,
  CodexBrandIcon,
  GeminiBrandIcon,
  GitHubBrandIcon,
  KodoPocketLogoMark,
} from "@/components/icons/BrandMarks";
import {
  MochiBox,
  MochiCode,
  MochiCompass,
  MochiGithub,
  MochiPhone,
  MochiPlug,
} from "@/components/icons/MochiIcons";

const TAB_ITEMS = [
  {
    value: "run",
    label: "Run",
    icon: <MochiCompass className="h-4 w-4" />,
  },
  {
    value: "projects",
    label: "Projects",
    icon: <MochiBox className="h-4 w-4" />,
  },
  {
    value: "dev",
    label: "Dev",
    icon: <MochiCode className="h-4 w-4" />,
  },
  {
    value: "runtime",
    label: "Runtime",
    icon: <MochiPlug className="h-4 w-4" />,
  },
];

const THEME_ITEMS = [
  { value: "dark", label: "Dark" },
  { value: "light", label: "Light" },
];

const AI_ENGINES = [
  {
    id: "openai",
    label: "ChatGPT Go / Plus",
    provider: "OpenAI · Go, Plus & Pro OAuth",
    model: "gpt-6-luna",
    authMode: "In-App OAuth :1455 / Device Code",
    accent: "#10A37F",
    icon: <CodexBrandIcon className="h-4 w-4" />,
  },
  {
    id: "gemini",
    label: "Gemini Pro",
    provider: "Google Gemini · OAuth / Studio",
    model: "gemini-2.5-pro",
    authMode: "opencode-gemini-auth",
    accent: "#4285F4",
    icon: <GeminiBrandIcon className="h-4 w-4" />,
  },
  {
    id: "antigravity",
    label: "Antigravity",
    provider: "Google Antigravity · Multi-Account",
    model: "gemini-3-pro-high / claude-sonnet",
    authMode: "opencode-antigravity-auth",
    accent: "#0055FF",
    icon: <AntigravityBrandIcon className="h-4 w-4" />,
  },
  {
    id: "anthropic",
    label: "Claude Max",
    provider: "Anthropic · Pro / Max / API",
    model: "claude-sonnet-4-5",
    authMode: "opencode-anthropic-auth / sk-ant",
    accent: "#D97757",
    icon: <ClaudeBrandIcon className="h-4 w-4" />,
  },
  {
    id: "copilot",
    label: "Copilot",
    provider: "GitHub Copilot · Free / Pro",
    model: "copilot / gpt-4.1",
    authMode: "GitHub Device OAuth",
    accent: "#8B5CF6",
    icon: <GitHubBrandIcon className="h-4 w-4" />,
  },
];

const WORKSPACES = [
  { name: "work/api-gateway", branch: "main", runtime: "OpenCode 1.19.4" },
  { name: "work/nextjs-ui", branch: "feat/glass", runtime: "Node 22 + Bun" },
  { name: "work/rust-worker", branch: "fix/pty", runtime: "Cargo 1.84" },
];

export function GlissePocketDemo() {
  const [surfaceTheme, setSurfaceTheme] = useState<"dark" | "light">("dark");
  const [activeTab, setActiveTab] = useState("run");
  const [selectedEngineId, setSelectedEngineId] = useState("openai");
  const [autoBoot, setAutoBoot] = useState(true);
  const [wakeLock, setWakeLock] = useState(true);
  const [seccompCompat, setSeccompCompat] = useState(false);
  const [search, setSearch] = useState("");
  const [progress, setProgress] = useState(86);

  useEffect(() => {
    const syncWithSite = () => {
      const dark = document.documentElement.classList.contains("dark");
      setSurfaceTheme(dark ? "dark" : "light");
    };
    syncWithSite();
    const obs = new MutationObserver(syncWithSite);
    obs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => obs.disconnect();
  }, []);

  const filteredWorkspaces = WORKSPACES.filter((w) =>
    w.name.toLowerCase().includes(search.trim().toLowerCase()),
  );
  const selectedEngine =
    AI_ENGINES.find((e) => e.id === selectedEngineId) ?? AI_ENGINES[0];

  const isDark = surfaceTheme === "dark";

  return (
    <div
      data-theme={surfaceTheme}
      className="relative overflow-hidden rounded-3xl border border-[var(--panel-border)] p-5 sm:p-8"
      style={{
        background: isDark
          ? "radial-gradient(circle at 18% 12%, rgba(0, 85, 255, 0.28), transparent 45%), radial-gradient(circle at 86% 84%, rgba(16, 185, 129, 0.2), transparent 44%), #0a0b0e"
          : "radial-gradient(circle at 18% 12%, rgba(0, 136, 255, 0.16), transparent 48%), radial-gradient(circle at 86% 84%, rgba(52, 199, 89, 0.14), transparent 44%), #eef1f7",
        color: isDark ? "#f8fafc" : "#0f172a",
      }}
    >
      {/* Subtle architectural grid underneath Glisse glass */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          backgroundImage: isDark
            ? "linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)"
            : "linear-gradient(to right, rgba(15,23,42,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,23,42,0.06) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />

      <div className="relative z-10 flex flex-col gap-6">
        {/* Header Bar with Live Glisse SegmentedControl */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <KodoPocketLogoMark className="h-9 w-9 shrink-0" />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display text-base font-bold tracking-tight">
                  Glisse Liquid Glass Simulator
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-500">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  127.0.0.1:4096
                </span>
              </div>
              <p
                className="text-xs"
                style={{ color: isDark ? "rgba(226,232,240,0.72)" : "rgba(15,23,42,0.68)" }}
              >
                Interactive iOS 26 glass components &amp; Multi-Agent Account Switcher mirroring KodoPocket&apos;s Android UI.
              </p>
            </div>
          </div>

          <SegmentedControl
            items={THEME_ITEMS}
            value={surfaceTheme}
            onValueChange={(v) => setSurfaceTheme(v === "light" ? "light" : "dark")}
            size="md"
          />
        </div>

        {/* Multi-Agent Subscription & Account Switcher Strip */}
        <Glass variant="regular" className="rounded-2xl p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] uppercase tracking-wider opacity-75">
                AI Engines · Multi-Account Switcher
              </span>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full border border-current/15 px-3 py-1 font-mono text-[11px]">
              <span style={{ color: selectedEngine.accent }}>{selectedEngine.icon}</span>
              <span className="font-semibold">{selectedEngine.model}</span>
              <span className="opacity-50">·</span>
              <span className="opacity-75">{selectedEngine.authMode}</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {AI_ENGINES.map((eng) => {
              const active = eng.id === selectedEngine.id;
              return (
                <button
                  key={eng.id}
                  type="button"
                  onClick={() => setSelectedEngineId(eng.id)}
                  className="inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold transition-all"
                  style={{
                    borderColor: active ? eng.accent : "rgba(148,163,184,0.28)",
                    backgroundColor: active
                      ? `${eng.accent}22`
                      : isDark
                        ? "rgba(255,255,255,0.04)"
                        : "rgba(15,23,42,0.04)",
                    color: active ? (isDark ? "#ffffff" : "#0f172a") : "inherit",
                  }}
                >
                  <span
                    className="flex h-5 w-5 items-center justify-center rounded-md"
                    style={{
                      backgroundColor: `${eng.accent}1f`,
                      color: eng.accent,
                    }}
                  >
                    {eng.icon}
                  </span>
                  <span>{eng.label}</span>
                  {active && (
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: eng.accent }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </Glass>

        {/* Two-column Glisse Interactive Deck */}
        <div className="grid gap-5 lg:grid-cols-2">
          {/* Left: Runtime & Search Panel */}
          <Glass
            variant="regular"
            className="flex flex-col justify-between gap-4 rounded-2xl p-5"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-wider opacity-70">
                  Workspace Filter
                </span>
                <MochiPhone className="h-4 w-4 opacity-70" />
              </div>

              <SearchField
                value={search}
                onValueChange={setSearch}
                placeholder="Search Ubuntu workspaces..."
                size="lg"
              />

              <div className="space-y-2 pt-1">
                {filteredWorkspaces.map((ws) => (
                  <Glass
                    key={ws.name}
                    variant="clear"
                    interactive
                    className="flex items-center justify-between rounded-xl px-3.5 py-2.5"
                  >
                    <div>
                      <div className="font-mono text-xs font-semibold">{ws.name}</div>
                      <div className="text-[11px] opacity-70">{ws.runtime}</div>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full border border-current/15 px-2 py-0.5 font-mono text-[10px]">
                      <MochiGithub className="h-3 w-3" />
                      {ws.branch}
                    </span>
                  </Glass>
                ))}
                {filteredWorkspaces.length === 0 && (
                  <div className="rounded-xl border border-dashed border-current/20 p-3 text-center text-xs opacity-70">
                    No matching workspace inside ~/work
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              <Button
                variant="filled"
                tint="#0055ff"
                onClick={() => setProgress((p) => (p >= 100 ? 35 : Math.min(100, p + 15)))}
              >
                Ping OpenCode Serve
              </Button>
              <Button variant="glass" onClick={() => setSearch("")}>
                Reset Filter
              </Button>
            </div>
          </Glass>

          {/* Right: iOS 26 Toggles + Memory + Floating Dock Preview */}
          <Glass
            variant="regular"
            className="flex flex-col justify-between gap-4 rounded-2xl p-5"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-wider opacity-70">
                  proot Lifecycle Switches
                </span>
                <span className="font-mono text-[11px] opacity-75">
                  Active Tab: <strong className="uppercase">{activeTab}</strong>
                </span>
              </div>

              <div className="space-y-2.5 rounded-2xl border border-current/10 p-3.5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-medium">Start Ubuntu on Launch</div>
                    <div className="text-[11px] opacity-65">Auto-boot 127.0.0.1:4096 daemon</div>
                  </div>
                  <Switch
                    checked={autoBoot}
                    onCheckedChange={setAutoBoot}
                    aria-label="Start Ubuntu on Launch"
                  />
                </div>

                <div className="h-px bg-current/10" />

                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-medium">Keep CPU Awake</div>
                    <div className="text-[11px] opacity-65">Prevent Android sleep during builds</div>
                  </div>
                  <Switch
                    checked={wakeLock}
                    onCheckedChange={setWakeLock}
                    aria-label="Keep CPU Awake"
                  />
                </div>

                <div className="h-px bg-current/10" />

                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-medium">Seccomp Compat Mode</div>
                    <div className="text-[11px] opacity-65">PROOT_NO_SECCOMP fallback flag</div>
                  </div>
                  <Switch
                    checked={seccompCompat}
                    onCheckedChange={setSeccompCompat}
                    aria-label="Seccomp Compat Mode"
                  />
                </div>
              </div>

              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between text-[11px] opacity-75">
                  <span>{selectedEngine.provider} · Readiness</span>
                  <span className="font-mono">{progress}%</span>
                </div>
                <Progress value={progress} max={100} />
              </div>
            </div>

            <div className="pt-2">
              <TabBar
                items={TAB_ITEMS}
                value={activeTab}
                onValueChange={setActiveTab}
              />
            </div>
          </Glass>
        </div>
      </div>
    </div>
  );
}
