"use client";

import { useState, type ReactNode } from "react";
import {
  AntigravityBrandIcon,
  ClaudeBrandIcon,
  CodexBrandIcon,
  GeminiBrandIcon,
  GitHubBrandIcon,
  OpenCodeBrandIcon,
} from "@/components/icons/BrandMarks";
import { MochiCheck, MochiLock } from "@/components/icons/MochiIcons";
import { KubaiIcon } from "@/lib/kubai";
import {
  TrazoCrayonUnderline,
  TrazoCurlyArrow,
  TrazoHeadphones,
} from "@/lib/trazo";

interface AuthEngineSpec {
  id: string;
  name: string;
  tiers: string;
  badge: string;
  accentHex: string;
  icon: ReactNode;
  pluginSpec: string;
  defaultModel: string;
  flowSteps: readonly string[];
  sampleAuthJson: string;
}

const POCKET_ENGINES: AuthEngineSpec[] = [
  {
    id: "openai",
    name: "OpenAI · ChatGPT",
    tiers: "Go · Plus · Pro · API",
    badge: "OAuth :1455",
    accentHex: "#10A37F",
    icon: <CodexBrandIcon className="h-6 w-6" />,
    pluginSpec: "Built-in Codex OAuth + sk-... key",
    defaultModel: "openai / gpt-6-luna",
    flowSteps: [
      "Chrome Custom Tab or Device Code sign-in directly inside KodoPocket",
      "Loopback listener on 127.0.0.1:1455 captures PKCE callback securely",
      "Writes oauth entry to ~/.local/share/opencode/auth.json & deduplicates via accountId",
    ],
    sampleAuthJson: `{
  "openai": {
    "type": "oauth",
    "accountId": "acct_chatgpt_go_01",
    "model": "gpt-6-luna",
    "refresh": "rt_enc_•••"
  }
}`,
  },
  {
    id: "gemini",
    name: "Google Gemini",
    tiers: "Pro · Ultra · Studio",
    badge: "gemini-auth",
    accentHex: "#4285F4",
    icon: <GeminiBrandIcon className="h-6 w-6" />,
    pluginSpec: "opencode-gemini-auth@1.4.15",
    defaultModel: "google / gemini-2.5-pro",
    flowSteps: [
      "Auto-registers opencode-gemini-auth@1.4.15 inside ~/.config/opencode/opencode.jsonc",
      "Connects Google AI Pro / Ultra OAuth or accepts an instant AIza... Studio key",
      "Vault backup preserves your active Gemini token across proot rebuilds",
    ],
    sampleAuthJson: `{
  "google": {
    "type": "oauth",
    "plugin": "opencode-gemini-auth@1.4.15",
    "tier": "Gemini Pro / Ultra",
    "model": "gemini-2.5-pro"
  }
}`,
  },
  {
    id: "antigravity",
    name: "Antigravity",
    tiers: "Personal · Multi-Acct",
    badge: "Vault Rotate",
    accentHex: "#6366F1",
    icon: <AntigravityBrandIcon className="h-6 w-6" />,
    pluginSpec: "opencode-antigravity-auth@1.6.0",
    defaultModel: "gemini-3-pro-high / claude-sonnet",
    flowSteps: [
      "Installs opencode-antigravity-auth@1.6.0 for Gemini 3 Pro & Antigravity Claude",
      "Store multiple Google accounts (Personal + Work) in AgentAccounts Vault",
      "One-tap switcher updates auth.json cleanly with credentialIdentity() dedup",
    ],
    sampleAuthJson: `{
  "google": {
    "plugin": "opencode-antigravity-auth@1.6.0",
    "email": "dev@personal.gmail",
    "models": ["gemini-3-pro-high", "claude-sonnet"]
  }
}`,
  },
  {
    id: "anthropic",
    name: "Claude Max",
    tiers: "Pro · Max · API Key",
    badge: "Pro / Max",
    accentHex: "#D97757",
    icon: <ClaudeBrandIcon className="h-6 w-6" />,
    pluginSpec: "opencode-anthropic-auth@0.0.13",
    defaultModel: "anthropic / claude-sonnet-4-5",
    flowSteps: [
      "Wires opencode-anthropic-auth@0.0.13 for Claude Pro / Max OAuth login",
      "Also supports Console API keys (sk-ant-...) with clipboard token detection",
      "Runs Sonnet & Opus coding sessions locally against ~/work Ubuntu repos",
    ],
    sampleAuthJson: `{
  "anthropic": {
    "type": "oauth",
    "plugin": "opencode-anthropic-auth@0.0.13",
    "tier": "Claude Pro / Max",
    "key": "sk-ant-oat01-•••"
  }
}`,
  },
  {
    id: "copilot",
    name: "GitHub Copilot",
    tiers: "Free · Pro · gh CLI",
    badge: "Device Code",
    accentHex: "#8B5CF6",
    icon: <GitHubBrandIcon className="h-6 w-6" />,
    pluginSpec: "GitHub Device OAuth + gh CLI sync",
    defaultModel: "github-copilot / gpt-4.1",
    flowSteps: [
      "Requests OAuth device_code with 1-tap verification URL + clipboard user_code copy",
      "Activates GitHub Copilot models immediately inside OpenCode headless server",
      "Pairs with GitHub.kt so git clone, commit, push, and gh PRs run natively in ~/work",
    ],
    sampleAuthJson: `{
  "github-copilot": {
    "type": "oauth",
    "grant": "device_code",
    "refresh": "gho_•••"
  }
}`,
  },
  {
    id: "opencode-go",
    name: "OpenCode Zen",
    tiers: "Big Pickle · 50+ APIs",
    badge: "50+ Models",
    accentHex: "#0055FF",
    icon: <OpenCodeBrandIcon className="h-6 w-6" />,
    pluginSpec: "Console Key + CustomProviders.kt",
    defaultModel: "opencode / big-pickle (free)",
    flowSteps: [
      "Works immediately with free Big Pickle models + one-tap Console API setup",
      "CustomProviders.kt connects DeepSeek, OpenRouter, xAI Grok, Groq, Mistral, or Ollama",
      "ToolCallFix (/llm/<token>/...) repairs tool-call JSON on lightweight endpoints",
    ],
    sampleAuthJson: `{
  "opencode-go": {
    "type": "api",
    "console": "https://opencode.ai/console",
    "gateways": ["deepseek", "openrouter", "groq"]
  }
}`,
  },
];

export function PocketProviderStrip() {
  const [selectedId, setSelectedId] = useState<string>("openai");
  const [vaultProfile, setVaultProfile] = useState<"personal" | "work">("personal");
  const active = POCKET_ENGINES.find((e) => e.id === selectedId) ?? POCKET_ENGINES[0]!;

  const activeJson =
    vaultProfile === "personal"
      ? active.sampleAuthJson
      : active.sampleAuthJson
          .replace("personal", "work-team")
          .replace("acct_chatgpt_go_01", "acct_chatgpt_work_02")
          .replace("Gemini Pro / Ultra", "Gemini Workspace Pro")
          .replace("Claude Pro / Max", "Claude Team Max")
          .replace("gho_•••", "gho_work_•••");

  return (
    <section
      id="auth-vault"
      className="scroll-mt-24 relative border-y border-[var(--subtle-divide)] bg-[var(--panel-bg)]/55 py-16 backdrop-blur-sm sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* KodoRun-style centered editorial header with Trazo underline, arrow & sticker */}
        <div className="relative mx-auto max-w-2xl text-center">
          <div className="pointer-events-none absolute -right-4 top-0 hidden md:block lg:-right-20" aria-hidden="true">
            <TrazoHeadphones size={46} rotate={12} />
          </div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--accent)]">
            AgentAccounts.kt · Multi-Account Credential Vault
          </p>
          <h2 className="mt-2 font-display text-[1.9rem] font-bold leading-[1.1] tracking-[-0.035em] text-[var(--text-primary)] sm:text-[2.45rem]">
            Bring ChatGPT Go, Gemini Pro,{" "}
            <span className="relative inline-block tone-2">
              Claude Max, or Antigravity
              <TrazoCrayonUnderline color="#0055ff" variant="wave" className="mt-0.5" />
            </span>
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
            Click any AI engine below to inspect its native Android OAuth flow, automatic OpenCode plugin registration, and persistent <code className="font-mono text-xs">auth.json</code> vault sync.
          </p>
          <div className="pointer-events-none mx-auto mt-1 flex justify-center opacity-80" aria-hidden="true">
            <TrazoCurlyArrow size={30} rotate={90} />
          </div>
        </div>

        {/* 6-Card Signature Provider Strip */}
        <div className="mt-8 grid grid-cols-2 gap-3.5 md:grid-cols-3 lg:grid-cols-6">
          {POCKET_ENGINES.map((engine) => {
            const isSel = engine.id === active.id;
            return (
              <button
                key={engine.id}
                type="button"
                onClick={() => setSelectedId(engine.id)}
                className={`kr-box-3d kr-box-3d-hover group flex flex-col justify-between bg-[var(--panel-bg)] p-4 text-left transition-all ${
                  isSel
                    ? "border-[#0055ff] ring-2 ring-[#0055ff]/25"
                    : ""
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-current/15"
                    style={{
                      backgroundColor: `${engine.accentHex}16`,
                      color: engine.accentHex,
                    }}
                  >
                    {engine.icon}
                  </span>
                  <span
                    className="rounded px-1.5 py-0.5 font-mono text-[9.5px] font-bold"
                    style={{
                      backgroundColor: `${engine.accentHex}16`,
                      color: engine.accentHex,
                    }}
                  >
                    {engine.badge}
                  </span>
                </div>
                <div className="mt-4">
                  <div className="font-display text-[15px] font-bold text-[var(--text-primary)]">
                    {engine.name}
                  </div>
                  <div className="mt-0.5 font-mono text-[10.5px] leading-snug text-[var(--text-tertiary)]">
                    {engine.tiers}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Live Selected Engine Vault + auth.json Specification Panel */}
        <div className="kr-box-3d mt-6 bg-[var(--panel-bg)] p-5 sm:p-7">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--subtle-divide)] pb-3.5">
                <div className="flex items-center gap-3">
                  <span
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-current/20"
                    style={{
                      backgroundColor: `${active.accentHex}18`,
                      color: active.accentHex,
                    }}
                  >
                    {active.icon}
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                      {active.name}
                    </h3>
                    <div className="font-mono text-[11px] text-[var(--text-secondary)]">
                      Plugin: <span className="font-semibold text-[var(--text-primary)]">{active.pluginSpec}</span>
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setVaultProfile((p) => (p === "personal" ? "work" : "personal"))
                    }
                    className="kr-para kr-para-interactive bg-[var(--accent-soft)] px-3 py-1 font-mono text-[10.5px] font-bold text-[var(--accent)]"
                  >
                    <span className="kr-unskew">
                      Rotate Account: {vaultProfile === "personal" ? "Personal" : "Work Pro"}
                    </span>
                  </button>
                  <span className="kr-para bg-[var(--emerald-soft)] px-3 py-1 font-mono text-[10.5px] font-bold text-[var(--emerald)]">
                    <span className="kr-unskew inline-flex items-center gap-1.5">
                      <MochiLock className="h-3.5 w-3.5" />
                      Vault + auth.json Sync
                    </span>
                  </span>
                </div>
              </div>

              <ul className="space-y-2.5">
                {active.flowSteps.map((step) => (
                  <li key={step} className="flex items-start gap-2.5 text-sm text-[var(--text-secondary)]">
                    <MochiCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--emerald)]" />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap items-center gap-2 pt-1 font-mono text-[11px]">
                <span className="text-[var(--text-tertiary)]">Default Route:</span>
                <span className="rounded-md border border-[var(--panel-border)] bg-[var(--page-bg)] px-2.5 py-1 font-semibold text-[var(--accent)]">
                  {active.defaultModel}
                </span>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="flex h-full flex-col justify-between rounded-2xl border border-white/10 bg-[#0b0d12] p-4 font-mono text-xs text-[#e2e8f0]">
                <div>
                  <div className="mb-2.5 flex items-center justify-between border-b border-white/10 pb-2 text-[10.5px] text-slate-400">
                    <span className="inline-flex items-center gap-1.5">
                      <KubaiIcon name="lock" mode="line" size={12} color="#30d158" />
                      <span>~/.local/share/opencode/auth.json</span>
                    </span>
                    <span className="text-[#60a5fa]">
                      {vaultProfile === "personal" ? "profile #1 · deduped" : "profile #2 · swapped"}
                    </span>
                  </div>
                  <pre className="overflow-x-auto whitespace-pre-wrap leading-relaxed text-[#a5f3fc]">
                    <code>{activeJson}</code>
                  </pre>
                </div>
                <div className="mt-3 border-t border-white/10 pt-2 text-[10.5px] text-slate-400">
                  Backed up in <code className="text-slate-200">files/vault/</code> before resetRuntime().
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
