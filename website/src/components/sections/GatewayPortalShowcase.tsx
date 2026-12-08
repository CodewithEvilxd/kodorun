"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AntigravityBrandIcon,
  ClaudeBrandIcon,
  CodexBrandIcon,
  CursorBrandIcon,
  GeminiBrandIcon,
  GitHubBrandIcon,
  OpenCodeBrandIcon,
} from "@/components/icons/BrandMarks";
import { KubaiIcon } from "@/lib/kubai";
import { MochiCheck, MochiDownload, MochiPhone, MochiPlug } from "@/components/icons/MochiIcons";
import { ANDROID_APK, KODORUN_PRODUCT } from "@/data/kodorun";
import { KODOPOCKET_PRODUCT, KODORUN_VS_KODOPOCKET } from "@/data/kodopocket";

type ScenarioKey = "bridge" | "pocket" | "both";

interface ScenarioMeta {
  id: ScenarioKey;
  label: string;
  badge: string;
  title: string;
  summary: string;
  commandLabel: string;
  commandText: string;
  primaryHref: string;
  primaryLabel: string;
  accentClass: string;
  highlights: readonly string[];
}

const SCENARIOS: readonly ScenarioMeta[] = [
  {
    id: "bridge",
    label: "Laptop + Phone",
    badge: "KodoRun Bridge · v1.0.10",
    title: "Drive your full desktop builds, Docker stacks, and local servers remotely.",
    summary:
      "Leave heavyweight compilation, localhost dev servers, and desktop AI CLIs running on your workstation while commanding everything at 24fps from your phone.",
    commandLabel: "Run on PC / Mac",
    commandText: KODORUN_PRODUCT.cliCommand,
    primaryHref: "/kodorun",
    primaryLabel: "Open KodoRun",
    accentClass: "text-[var(--emerald)]",
    highlights: [
      "Zero-knowledge XChaCha20 V2 E2EE WebSocket relay",
      "Full 24fps Rust wezterm PTY + CodeMirror + Git diffs",
      "Auto-forwarded HTTP ports on your phone preview",
    ],
  },
  {
    id: "pocket",
    label: "Phone Only",
    badge: "KodoPocket Standalone · v1.1.0",
    title: "Code, run OpenCode, and preview localhost purely inside Android — no computer needed.",
    summary:
      "Installs Ubuntu 24.04.5 PRoot + OpenCode locally on your phone with Multi-Account OAuth Vault (ChatGPT Go/Plus/Pro, Gemini, Antigravity, Claude, Copilot) and iOS 26 Glisse Liquid Glass UI.",
    commandLabel: "Direct Android APK",
    commandText: `${KODOPOCKET_PRODUCT.packageName} · ${KODOPOCKET_PRODUCT.sizeLabel}`,
    primaryHref: "/pocket",
    primaryLabel: "Open KodoPocket",
    accentClass: "text-[#0055ff] dark:text-[#60a5fa]",
    highlights: [
      "Runs Ubuntu 24.04 PRoot + OpenCode on 127.0.0.1:4096",
      "In-app Custom Tab OAuth & Encrypted Account Switcher",
      "Calm Command Deck Home & iOS 26 Floating Liquid Dock",
    ],
  },
  {
    id: "both",
    label: "Install Both",
    badge: "Distinct APKs · Zero Conflict",
    title: "Keep dev.kodorun.app and dev.kodorun.pocket installed side by side.",
    summary:
      "Because they use separate Android package IDs, you can keep KodoRun for heavy workstation repos and KodoPocket for travel, offline PRoot sandboxes, and quick fixes on the train.",
    commandLabel: "Package IDs",
    commandText: `${ANDROID_APK.packageId} + ${KODOPOCKET_PRODUCT.packageName}`,
    primaryHref: "/install",
    primaryLabel: "Download Both",
    accentClass: "text-[var(--accent)]",
    highlights: [
      "KodoPocket can also connect to remote KodoRun endpoints",
      "Unified GitHub, OAuth & MCP hardware tooling philosophy",
      "Both open-source under MIT inside one monorepo",
    ],
  },
];

const ECOSYSTEM_ENGINES = [
  { name: "Claude Code / Pro", tag: "Anthropic", icon: ClaudeBrandIcon, color: "text-[#D97757]" },
  { name: "ChatGPT Go / Codex", tag: "OpenAI", icon: CodexBrandIcon, color: "text-[#10A37F]" },
  { name: "Google Gemini", tag: "Gemini CLI · Studio", icon: GeminiBrandIcon, color: "text-[#4285F4]" },
  { name: "Google Antigravity", tag: "Multi-Account", icon: AntigravityBrandIcon, color: "" },
  { name: "Cursor Agent", tag: "Desktop CLI", icon: CursorBrandIcon, color: "text-[var(--text-primary)]" },
  { name: "GitHub Copilot", tag: "Device OAuth", icon: GitHubBrandIcon, color: "text-[#8B5CF6]" },
  { name: "OpenCode", tag: "50+ Providers", icon: OpenCodeBrandIcon, color: "text-[var(--accent)]" },
] as const;

export function GatewayPortalShowcase() {
  const [scenario, setScenario] = useState<ScenarioKey>("pocket");
  const [copied, setCopied] = useState(false);

  const active = SCENARIOS.find((s) => s.id === scenario) ?? SCENARIOS[1];

  const handleCopy = () => {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    navigator.clipboard.writeText(active.commandText).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }).catch(() => {});
  };

  return (
    <>
      {/* 1. Interactive Workflow Decision Bar & Architecture Diff */}
      <section
        id="compare"
        aria-label="Compare KodoRun and KodoPocket"
        className="relative z-10 border-t border-[var(--panel-border)] bg-[var(--page-bg)] py-16 sm:py-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-[var(--panel-border)] bg-[var(--panel-bg)] px-3 py-1 font-mono text-[10.5px] font-semibold uppercase tracking-[0.09em] text-[var(--accent)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" aria-hidden="true" />
                <span>Side-by-Side Matchmaker</span>
              </div>
              <h2 className="mt-3 font-display text-[1.7rem] font-bold leading-tight tracking-[-0.03em] text-[var(--text-primary)] sm:text-[2.35rem]">
                Pick the setup that fits how you work.
              </h2>
              <p className="mt-2.5 text-[14.5px] leading-relaxed text-[var(--text-secondary)] sm:text-[15.5px]">
                Both projects ship under the same engineering bar — select your workflow below to inspect runtime fit and specs.
              </p>
            </div>

            {/* Responsive Segmented Scenario Pill Switcher */}
            <div
              role="tablist"
              aria-label="Choose coding workflow scenario"
              className="grid grid-cols-1 gap-1.5 rounded-2xl border border-[var(--panel-border)] bg-[var(--tray-bg)] p-1.5 sm:inline-flex sm:shrink-0 sm:grid-cols-none"
            >
              {SCENARIOS.map((item) => {
                const selected = item.id === scenario;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setScenario(item.id)}
                    className={`whitespace-nowrap rounded-xl px-3.5 py-2 text-left text-[12.5px] font-semibold transition-all sm:text-center sm:text-[13px] ${
                      selected
                        ? "bg-[var(--panel-bg)] text-[var(--text-primary)] shadow-sm ring-1 ring-[var(--accent)]/40"
                        : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive Scenario Spotlight Panel */}
          <div className="mt-8 pl-tray">
            <div className="pl-panel grid gap-6 p-5 sm:p-8 lg:grid-cols-12 lg:items-center lg:gap-8">
              <div className="lg:col-span-7">
                <div className={`font-mono text-[11px] font-semibold uppercase tracking-[0.08em] ${active.accentClass}`}>
                  {active.badge}
                </div>
                <h3 className="mt-2 font-display text-xl font-bold tracking-[-0.02em] text-[var(--text-primary)] sm:text-2xl">
                  {active.title}
                </h3>
                <p className="mt-2.5 text-[14px] leading-relaxed text-[var(--text-secondary)] sm:text-[15px]">
                  {active.summary}
                </p>

                <ul className="mt-5 grid gap-2 sm:grid-cols-1">
                  {active.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2.5 text-[13px] text-[var(--text-primary)]">
                      <MochiCheck className={`mt-0.5 h-4 w-4 shrink-0 ${active.accentClass}`} />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col gap-3 rounded-2xl border border-[var(--panel-border)] bg-[var(--page-bg)]/90 p-4 sm:p-5 lg:col-span-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[var(--text-tertiary)]">
                    {active.commandLabel}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="rounded-md border border-[var(--panel-border)] bg-[var(--panel-bg)] px-2 py-0.5 font-mono text-[10.5px] font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
                  >
                    {copied ? "Copied" : "Copy"}
                  </button>
                </div>

                <div className="overflow-x-auto rounded-xl border border-[var(--panel-border)] bg-[#080c16] px-3.5 py-2.5 font-mono text-[12.5px] text-slate-100">
                  <span className="text-[var(--emerald)]">$</span> {active.commandText}
                </div>

                <div className="mt-1 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <Link
                    href={active.primaryHref}
                    data-kubai-trigger
                    className="kr-para kr-para-interactive justify-center bg-[var(--accent)] px-4 py-2.5 text-[13px] font-semibold text-white hover:brightness-110"
                  >
                    <span className="kr-unskew gap-1.5">
                      <span>{active.primaryLabel}</span>
                      <KubaiIcon name="arrow-right" mode="line" size={14} trigger="parent" />
                    </span>
                  </Link>
                  <a
                    href={active.id === "bridge" ? ANDROID_APK.href : KODOPOCKET_PRODUCT.apkHref}
                    download
                    className="kr-para kr-para-interactive justify-center bg-[var(--panel-bg)] px-4 py-2.5 text-[13px] font-semibold text-[var(--text-primary)]"
                  >
                    <span className="kr-unskew gap-1.5">
                      <MochiDownload className="h-4 w-4 text-[var(--accent)]" />
                      <span>{active.id === "bridge" ? `APK v${ANDROID_APK.version}` : `APK v${KODOPOCKET_PRODUCT.version}`}</span>
                    </span>
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Desktop Matrix Table (md and up) */}
          <div className="mt-8 hidden overflow-hidden rounded-2xl border border-[var(--panel-border)] bg-[var(--panel-bg)] shadow-sm md:block">
            <div className="grid grid-cols-12 border-b border-[var(--panel-border)] bg-[var(--tray-bg)]/70 px-6 py-3.5 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-secondary)]">
              <div className="col-span-3">Specification</div>
              <div className="col-span-4 flex items-center gap-2 text-[var(--text-primary)]">
                <MochiPlug className="h-3.5 w-3.5 text-[var(--emerald)]" />
                <span>KodoRun · v{ANDROID_APK.version}</span>
              </div>
              <div className="col-span-5 flex items-center gap-2 text-[#0055ff] dark:text-[#60a5fa]">
                <MochiPhone className="h-3.5 w-3.5" />
                <span>KodoPocket · v{KODOPOCKET_PRODUCT.version}</span>
              </div>
            </div>
            <div className="divide-y divide-[var(--subtle-divide)]">
              {KODORUN_VS_KODOPOCKET.map((row) => (
                <div
                  key={row.feature}
                  className="grid grid-cols-12 items-center gap-4 px-6 py-3.5 text-[13.5px] transition-colors hover:bg-[var(--page-bg)]/60"
                >
                  <div className="col-span-3 font-semibold text-[var(--text-primary)]">{row.feature}</div>
                  <div className="col-span-4 text-[var(--text-secondary)]">{row.kodorun}</div>
                  <div className="col-span-5 font-medium text-[var(--text-primary)]">{row.kodopocket}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Mobile Stacked Diff Cards (below md — zero horizontal clip) */}
          <div className="mt-6 grid gap-3 md:hidden">
            {KODORUN_VS_KODOPOCKET.map((row) => (
              <div
                key={row.feature}
                className="rounded-2xl border border-[var(--panel-border)] bg-[var(--panel-bg)] p-4 shadow-sm"
              >
                <div className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[var(--accent)]">
                  {row.feature}
                </div>
                <div className="mt-2.5 grid gap-2">
                  <div className="rounded-xl border border-[var(--panel-border)] bg-[var(--page-bg)]/80 px-3 py-2">
                    <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold text-[var(--emerald)]">
                      <MochiPlug className="h-3 w-3" />
                      <span>KodoRun</span>
                    </div>
                    <p className="mt-0.5 text-[12.5px] leading-snug text-[var(--text-secondary)]">{row.kodorun}</p>
                  </div>
                  <div className="rounded-xl border border-[#0055ff]/25 bg-[#0055ff]/[0.05] px-3 py-2">
                    <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold text-[#0055ff] dark:text-[#60a5fa]">
                      <MochiPhone className="h-3 w-3" />
                      <span>KodoPocket</span>
                    </div>
                    <p className="mt-0.5 text-[12.5px] leading-snug text-[var(--text-primary)]">{row.kodopocket}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Ecosystem Engines Strip */}
      <section
        id="ecosystem"
        aria-label="Supported AI coding engines across Kodo Suite"
        className="relative z-10 border-t border-[var(--panel-border)] bg-[var(--page-bg-elevated)] py-12 sm:py-16"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <div className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.09em] text-[var(--text-tertiary)]">
                Supported Runtimes &amp; Models
              </div>
              <h2 className="mt-1 font-display text-lg font-bold tracking-tight text-[var(--text-primary)] sm:text-xl">
                Connect your own subscriptions, CLI logins, or API keys.
              </h2>
            </div>
            <Link
              href="/docs"
              className="font-mono text-[12px] font-semibold text-[var(--accent)] hover:underline"
            >
              Read architecture docs →
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7">
            {ECOSYSTEM_ENGINES.map((engine) => {
              const Icon = engine.icon;
              return (
                <div
                  key={engine.name}
                  className="group flex flex-col items-center justify-center rounded-2xl border border-[var(--panel-border)] bg-[var(--panel-bg)] p-3.5 text-center transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--accent)]/45 hover:shadow-md"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--panel-border)] bg-[var(--page-bg)] transition-transform duration-200 group-hover:scale-105">
                    <Icon className={`h-5 w-5 ${engine.color}`} />
                  </div>
                  <div className="mt-2.5 text-[12px] font-semibold leading-tight text-[var(--text-primary)]">
                    {engine.name}
                  </div>
                  <div className="mt-0.5 font-mono text-[10px] text-[var(--text-tertiary)]">
                    {engine.tag}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
