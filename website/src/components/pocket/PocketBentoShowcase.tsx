"use client";

import { useState } from "react";
import {
  TrazoCoralKey,
  TrazoCrayonUnderline,
  TrazoFloppyDisk,
  TrazoFlowerCat,
  TrazoLightningBolt,
  TrazoMintGem,
  TrazoMouse,
  TrazoTape,
  TrazoXpBadge,
} from "@/lib/trazo";

const GLISSE_THEMES = [
  {
    id: "obsidian",
    label: "Obsidian",
    surface: "#22232A @ 78%",
    rim: "rgba(255,255,255,0.28)",
    bgHex: "#0A0B0E",
    accentHex: "#0A84FF",
  },
  {
    id: "paper",
    label: "Paper",
    surface: "#FFFFFF @ 78%",
    rim: "rgba(255,255,255,0.95)",
    bgHex: "#F2F2F7",
    accentHex: "#0055FF",
  },
  {
    id: "cobalt",
    label: "Cobalt",
    surface: "#122147 @ 78%",
    rim: "rgba(96,165,250,0.45)",
    bgHex: "#081229",
    accentHex: "#3B82F6",
  },
  {
    id: "emerald",
    label: "Emerald",
    surface: "#0F291E @ 78%",
    rim: "rgba(48,209,88,0.45)",
    bgHex: "#07150F",
    accentHex: "#30D158",
  },
  {
    id: "terminal",
    label: "Terminal",
    surface: "#161B16 @ 84%",
    rim: "rgba(163,230,53,0.40)",
    bgHex: "#0A0D0A",
    accentHex: "#84CC16",
  },
] as const;

export function PocketBentoShowcase() {
  const [themeIdx, setThemeIdx] = useState(0);
  const activeTheme = GLISSE_THEMES[themeIdx] ?? GLISSE_THEMES[0]!;

  return (
    <section id="features" className="scroll-mt-24 relative py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="kr-para bg-[var(--amber-soft)] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--amber)]">
              <span className="kr-unskew">Everything Baked Into 4.98 MB</span>
            </span>
            <h2 className="mt-4 font-display text-[2.1rem] font-bold leading-[1.08] tracking-[-0.04em] text-[var(--text-primary)] sm:text-[2.75rem]">
              Engineered for mobile reality.{" "}
              <span className="relative inline-block tone-2">
                No cloud compromises.
                <TrazoCrayonUnderline color="#c25e00" variant="wave" className="mt-0.5" />
              </span>
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-[var(--text-secondary)]">
            Adaptive iOS 26 Glisse themes, surviving credential vaults, virtual proc nodes, and tool-call JSON healing built straight into Kotlin.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {/* Card 1: Warm Amber Featured Card — 5 Adaptive Glisse Themes & Launcher Icons */}
          <div
            className="kr-box-3d kr-box-3d-hover relative flex flex-col justify-between p-6 md:col-span-2"
            style={{ backgroundColor: "var(--amber-soft)" }}
          >
            <div className="pointer-events-none absolute right-4 top-4 hidden sm:block" aria-hidden="true">
              <TrazoFloppyDisk size={44} rotate={10} />
            </div>
            <div>
              <span className="font-mono text-[11px] font-bold uppercase tracking-[0.11em] text-[var(--amber)]">
                GlisseGlass.kt · Adaptive UI
              </span>
              <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                5 Glisse Themes &amp; 5 Launcher Icons
              </h3>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
                Switch Jetpack Compose liquid-glass surface presets and matching Pocket Fox Android launcher aliases without losing running PRoot sessions.
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                {GLISSE_THEMES.map((theme, idx) => {
                  const sel = idx === themeIdx;
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => setThemeIdx(idx)}
                      className={`kr-para kr-para-interactive px-3 py-1 font-mono text-[10.5px] font-bold ${
                        sel
                          ? "bg-[var(--text-primary)] text-[var(--panel-bg)]"
                          : "bg-[var(--panel-bg)] text-[var(--text-primary)]"
                      }`}
                    >
                      <span className="kr-unskew inline-flex items-center gap-1.5">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: theme.accentHex }}
                        />
                        {theme.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--panel-border)] bg-[var(--panel-bg)]/90 px-4 py-3 font-mono text-[11px]">
              <div className="flex items-center gap-2.5">
                <span
                  className="h-6 w-6 rounded-lg border border-white/20 shadow-xs"
                  style={{ backgroundColor: activeTheme.bgHex }}
                />
                <div>
                  <div className="font-bold text-[var(--text-primary)]">{activeTheme.surface}</div>
                  <div className="text-[10px] text-[var(--text-tertiary)]">Rim: {activeTheme.rim}</div>
                </div>
              </div>
              <span className="font-semibold" style={{ color: activeTheme.accentHex }}>
                Accent {activeTheme.accentHex}
              </span>
            </div>
          </div>

          {/* Card 2: Vault.kt */}
          <div className="kr-box-3d kr-box-3d-hover relative flex flex-col justify-between bg-[var(--panel-bg)] p-6">
            <div className="pointer-events-none absolute right-3.5 top-3.5" aria-hidden="true">
              <TrazoMintGem size={34} rotate={-8} />
            </div>
            <div>
              <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.11em] text-[var(--emerald)]">
                Vault.kt · Persistence
              </span>
              <h3 className="mt-2 font-display text-lg font-bold text-[var(--text-primary)]">
                Survives Runtime Resets
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                Mirrors <code className="font-mono">auth.json</code> &amp; <code className="font-mono">AGENTS.md</code> into external <code className="font-mono">files/vault/</code> before <code className="font-mono">resetRuntime()</code> so you never re-login.
              </p>
            </div>
            <div className="mt-5 font-mono text-[10.5px] font-semibold text-[var(--emerald)]">
              Vault.save() → Vault.restore()
            </div>
          </div>

          {/* Card 3: Virtual /proc + Auto-Seccomp */}
          <div className="kr-box-3d kr-box-3d-hover relative flex flex-col justify-between bg-[var(--panel-bg)] p-6">
            <div className="pointer-events-none absolute right-3.5 top-3.5" aria-hidden="true">
              <TrazoCoralKey size={34} rotate={12} />
            </div>
            <div>
              <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.11em] text-[var(--accent)]">
                ProotCommand.kt
              </span>
              <h3 className="mt-2 font-display text-lg font-bold text-[var(--text-primary)]">
                Fake /proc &amp; Auto Seccomp
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                Generates CPU-matched <code className="font-mono">/proc/stat</code> &amp; <code className="font-mono">/proc/loadavg</code> and falls back to <code className="font-mono">PROOT_NO_SECCOMP=1</code> on strict kernels.
              </p>
            </div>
            <div className="mt-5 font-mono text-[10.5px] font-semibold text-[var(--accent)]">
              6.2.1-PRoot-Distro
            </div>
          </div>

          {/* Card 4: ToolCallFix Proxy */}
          <div className="kr-box-3d kr-box-3d-hover relative flex flex-col justify-between bg-[var(--panel-bg)] p-6">
            <div className="pointer-events-none absolute right-3.5 top-3.5" aria-hidden="true">
              <TrazoMouse size={36} rotate={-10} />
            </div>
            <div>
              <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.11em] text-[var(--amber)]">
                PhoneBridge.kt
              </span>
              <h3 className="mt-2 font-display text-lg font-bold text-[var(--text-primary)]">
                ToolCallFix JSON Repair
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                Built-in <code className="font-mono">/llm/&lt;token&gt;/</code> proxy normalizes flaky function-call JSON from OpenCode Zen, DeepSeek &amp; local LLMs.
              </p>
            </div>
            <div className="mt-5 font-mono text-[10.5px] font-semibold text-[var(--amber)]">
              Zero stalled tool loops
            </div>
          </div>

          {/* Card 5: EventHub SSE */}
          <div className="kr-box-3d kr-box-3d-hover relative flex flex-col justify-between bg-[var(--panel-bg)] p-6">
            <div className="pointer-events-none absolute right-3.5 top-3.5" aria-hidden="true">
              <TrazoXpBadge size={36} rotate={8} />
            </div>
            <div>
              <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.11em] text-[var(--accent)]">
                EventHub.kt
              </span>
              <h3 className="mt-2 font-display text-lg font-bold text-[var(--text-primary)]">
                Resilient /global/event SSE
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                Single OkHttp 64-req connection pool with <code className="font-mono">10s</code> heartbeat, <code className="font-mono">20s</code> ping &amp; <code className="font-mono">500ms-8s</code> auto backoff.
              </p>
            </div>
            <div className="mt-5 font-mono text-[10.5px] font-semibold text-[var(--accent)]">
              BasicAuth :4096 stream
            </div>
          </div>

          {/* Card 6: Wide Card with Fox Sticker — Local OR Remote Bridge */}
          <div className="kr-box-3d kr-box-3d-hover relative flex flex-col justify-between overflow-hidden bg-[var(--panel-bg)] p-6 md:col-span-2">
            <div className="pointer-events-none absolute -right-2 top-3 opacity-85" aria-hidden="true">
              <TrazoTape size={44} rotate={24} />
            </div>
            <div className="pointer-events-none absolute bottom-3 right-4 hidden sm:block" aria-hidden="true">
              <TrazoFlowerCat size={46} rotate={-8} />
            </div>
            <div className="pointer-events-none absolute bottom-5 right-20 hidden sm:block" aria-hidden="true">
              <TrazoLightningBolt size={28} rotate={12} />
            </div>

            <div className="max-w-lg">
              <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.11em] text-[var(--emerald)]">
                Standalone + Multi-Target
              </span>
              <h3 className="mt-2 font-display text-xl font-bold text-[var(--text-primary)]">
                Run locally in PRoot — or switch targets anytime.
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                Boot Ubuntu 24.04 right inside Android when you are away from your desk, or point KodoPocket at any remote OpenCode server URL on your LAN and EventHub reconnects without dropping UI state.
              </p>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {["127.0.0.1:4096 Local", "Remote LAN / HTTPS", "Open Source MIT"].map((chip) => (
                <span key={chip} className="kr-keycap">
                  <span>{chip}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
