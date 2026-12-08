import Image from "next/image";
import Link from "next/link";
import { ScrollBackdropLayer } from "@/components/layout/ScrollBackdropLayer";
import { GatewayPortalShowcase } from "@/components/sections/GatewayPortalShowcase";
import { KodoPocketLogoMark, KodoRunLogoMark } from "@/components/icons/BrandMarks";
import { MochiCheck, MochiDownload, MochiPhone, MochiPlug } from "@/components/icons/MochiIcons";
import { KubaiIcon } from "@/lib/kubai";
import { ANDROID_APK, KODORUN_PRODUCT } from "@/data/kodorun";
import { KODOPOCKET_PRODUCT } from "@/data/kodopocket";

export default function HomePage() {
  return (
    <div id="overview" className="relative bg-[var(--page-bg)]">
      {/* Hero Portal Stage with Interactive Zephium Sky + Dual-Spectrum Aura */}
      <div className="relative overflow-hidden">
        <ScrollBackdropLayer />

        {/* Subtle Dual-Spectrum Ambient Depth Halos framing KodoRun (Emerald) & KodoPocket (Cobalt) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
        >
          <div className="absolute -left-24 top-28 h-80 w-80 rounded-full bg-[var(--emerald)]/12 blur-[110px] dark:bg-[var(--emerald)]/18" />
          <div className="absolute -right-24 top-24 h-80 w-80 rounded-full bg-[#0055ff]/16 blur-[110px] dark:bg-[#0055ff]/22" />
        </div>

        <section
          aria-label="Choose your Kodo runtime project"
          className="relative z-10 mx-auto flex max-w-6xl flex-col justify-center px-4 pb-8 pt-[74px] sm:px-6 sm:pb-10 sm:pt-[76px] lg:min-h-[min(calc(100svh-1rem),700px)] lg:px-8"
        >
          {/* Centered Portal Hero Copy */}
          <div className="mx-auto max-w-2xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--panel-border)] bg-[var(--panel-bg)]/90 px-3 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.09em] text-[var(--accent)] shadow-sm backdrop-blur-md">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--emerald)]" aria-hidden="true" />
              <span>Kodo Suite · Two Flagship Mobile IDEs</span>
            </div>

            <h1 className="mt-2.5 text-balance font-display text-[1.95rem] font-bold leading-[1.06] tracking-[-0.035em] text-[#090d16] [text-shadow:0_1px_12px_rgba(255,255,255,0.65)] dark:text-white dark:[text-shadow:0_4px_24px_rgba(4,9,20,0.92)] sm:text-[2.55rem]">
              Code anywhere. Pick your runtime.
            </h1>

            <p className="mx-auto mt-1.5 max-w-2xl text-[13.5px] leading-snug text-[#1e293b] [text-shadow:0_1px_10px_rgba(255,255,255,0.72)] dark:text-[#d5e0f0] dark:[text-shadow:0_2px_16px_rgba(4,9,20,0.9)] sm:text-[14.5px]">
              Tether live to your laptop over E2EE at 24fps with KodoRun, or boot Ubuntu 24.04 + OpenCode on-device with KodoPocket.
            </p>
          </div>

          {/* Dual Flagship Showcase Cards */}
          <div className="mt-4 grid gap-4 sm:mt-5 lg:grid-cols-2 lg:gap-6">
            {/* Project 01: KodoRun (Workstation Remote Bridge) */}
            <article className="pl-tray group flex w-full min-w-0 flex-col justify-between transition-transform duration-200 hover:-translate-y-1">
              <div className="pl-panel relative flex h-full min-w-0 flex-col justify-between overflow-hidden p-4 sm:p-5">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-12 -top-12 h-40 w-40 rounded-full bg-[var(--emerald)]/12 blur-3xl transition-opacity duration-300 group-hover:opacity-100"
                />

                <div className="relative z-10">
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--panel-border)] bg-[var(--page-bg)] p-1.5 shadow-sm sm:h-12 sm:w-12">
                        <KodoRunLogoMark className="h-8 w-8 sm:h-9 sm:w-9" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="font-display text-lg font-bold text-[var(--text-primary)] sm:text-xl">
                            KodoRun
                          </h2>
                          <span className="rounded-full border border-[var(--emerald)]/40 bg-[var(--emerald)]/12 px-2 py-0.5 font-mono text-[9.5px] font-semibold text-[var(--emerald)]">
                            v{ANDROID_APK.version}
                          </span>
                        </div>
                        <p className="truncate text-[11.5px] font-medium text-[var(--text-secondary)]">
                          Project 01 · PC / Mac Bridge
                        </p>
                      </div>
                    </div>

                    <span className="hidden shrink-0 items-center gap-1 rounded-full border border-[var(--panel-border)] bg-[var(--page-bg)]/80 px-2.5 py-0.5 font-mono text-[10px] text-[var(--text-secondary)] sm:inline-flex">
                      <MochiPlug className="h-3.5 w-3.5 text-[var(--emerald)]" />
                      <span>Host CLI</span>
                    </span>
                  </div>

                  {/* Interactive Visual Mini Stage: Workstation -> E2EE -> Phone PTY */}
                  <div className="mt-3 rounded-xl border border-[var(--panel-border)] bg-[#070b14] p-3 text-slate-200 shadow-inner">
                    <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2">
                      <div className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-[#ff5f57]" />
                        <span className="h-2 w-2 rounded-full bg-[#febc2e]" />
                        <span className="h-2 w-2 rounded-full bg-[#28c840]" />
                        <span className="ml-1.5 font-mono text-[10.5px] text-slate-400">
                          {KODORUN_PRODUCT.cliCommand}
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#10b981]/15 px-2 py-0.5 font-mono text-[9px] font-semibold text-[#34d399]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#34d399]" />
                        E2EE V2
                      </span>
                    </div>

                    <div className="mt-2.5 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-1.5 text-center sm:gap-2">
                      <div className="min-w-0 rounded-lg border border-white/10 bg-white/[0.04] px-2 py-1.5">
                        <div className="font-mono text-[10px] font-semibold text-white">Workstation</div>
                        <div className="mt-0.5 truncate text-[9.5px] text-slate-400">Claude · Codex · Cursor</div>
                      </div>
                      <div className="flex shrink-0 flex-col items-center px-0.5 sm:px-1">
                        <span className="font-mono text-[8.5px] font-semibold tracking-wider text-[#34d399]">
                          XChaCha20
                        </span>
                        <div className="mt-1 h-[2px] w-8 rounded-full bg-gradient-to-r from-[#10b981]/40 via-[#34d399] to-[#0a84ff]/70 sm:w-12" />
                      </div>
                      <div className="min-w-0 rounded-lg border border-white/10 bg-white/[0.04] px-2 py-1.5">
                        <div className="font-mono text-[10px] font-semibold text-white">24fps PTY</div>
                        <div className="mt-0.5 truncate text-[9.5px] text-slate-400">Diffs · Port Forward</div>
                      </div>
                    </div>

                    <div className="mt-2 flex items-center justify-between gap-2 rounded-lg bg-black/45 px-2.5 py-1 font-mono text-[10px] text-slate-300">
                      <span className="truncate">
                        <span className="text-[#34d399]">✓</span> relay active · wezterm FFI stream
                      </span>
                      <span className="shrink-0 text-slate-500">:3000 ⇄</span>
                    </div>
                  </div>

                  {/* Concise Capabilities */}
                  <ul className="mt-3 space-y-1.5 text-[12px] text-[var(--text-primary)] sm:text-[12.5px]">
                    <li className="flex items-start gap-2">
                      <MochiCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--emerald)]" />
                      <span>24fps Rust wezterm PTY + CodeMirror + live Git diffs</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <MochiCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--emerald)]" />
                      <span>Zero-knowledge relay via <code className="font-mono text-[11.5px]">{KODORUN_PRODUCT.cliCommand}</code></span>
                    </li>
                    <li className="flex items-start gap-2">
                      <MochiCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--emerald)]" />
                      <span>Package <code className="font-mono text-[11.5px]">{ANDROID_APK.packageId}</code> · {ANDROID_APK.sizeLabel}</span>
                    </li>
                  </ul>
                </div>

                {/* Responsive CTA Bar */}
                <div className="relative z-10 mt-4 grid grid-cols-1 gap-2 border-t border-[var(--panel-border)] pt-3.5 min-[430px]:grid-cols-2 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
                  <Link
                    href="/kodorun"
                    data-kubai-trigger
                    className="kr-para kr-para-interactive justify-center bg-[var(--accent)] px-3 py-2 text-[12.5px] font-semibold text-white hover:brightness-110 sm:px-4 sm:text-[13px]"
                  >
                    <span className="kr-unskew gap-1.5 whitespace-nowrap">
                      <span>Open KodoRun</span>
                      <KubaiIcon name="arrow-right" mode="line" size={14} trigger="parent" />
                    </span>
                  </Link>
                  <a
                    href={ANDROID_APK.href}
                    download={ANDROID_APK.fileName}
                    className="kr-para kr-para-interactive justify-center bg-[var(--page-bg)] px-3 py-2 text-[12.5px] font-semibold text-[var(--text-primary)] sm:px-3.5 sm:text-[13px]"
                  >
                    <span className="kr-unskew gap-1.5 whitespace-nowrap">
                      <MochiDownload className="h-3.5 w-3.5 shrink-0" />
                      <span>APK v{ANDROID_APK.version}</span>
                    </span>
                  </a>
                </div>
              </div>
            </article>

            {/* Project 02: KodoPocket (Standalone On-Device Ubuntu + OpenCode) */}
            <article className="pl-tray group flex w-full min-w-0 flex-col justify-between transition-transform duration-200 hover:-translate-y-1">
              <div className="pl-panel relative flex h-full min-w-0 flex-col justify-between overflow-hidden p-4 sm:p-5">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-[#0055ff]/20 blur-3xl transition-opacity duration-300 group-hover:opacity-100"
                />

                <div className="relative z-10">
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#0055ff]/35 bg-[#0b1120] p-1 shadow-sm sm:h-12 sm:w-12">
                        <KodoPocketLogoMark className="h-8 w-8 sm:h-9 sm:w-9" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="font-display text-lg font-bold text-[var(--text-primary)] sm:text-xl">
                            {KODOPOCKET_PRODUCT.name}
                          </h2>
                          <span className="rounded-full bg-[#0055ff] px-2 py-0.5 font-mono text-[9.5px] font-semibold text-white">
                            v{KODOPOCKET_PRODUCT.version} · NEW
                          </span>
                        </div>
                        <p className="truncate text-[11.5px] font-medium text-[#0055ff] dark:text-[#60a5fa]">
                          Project 02 · Standalone On-Device
                        </p>
                      </div>
                    </div>

                    <span className="hidden shrink-0 items-center gap-1 rounded-full border border-[#0055ff]/35 bg-[#0055ff]/10 px-2.5 py-0.5 font-mono text-[10px] text-[#0055ff] dark:text-[#60a5fa] sm:inline-flex">
                      <MochiPhone className="h-3.5 w-3.5" />
                      <span>No PC Needed</span>
                    </span>
                  </div>

                  {/* Interactive Visual Mini Stage: Real Glisse Phone Mockup + Telemetry */}
                  <div className="relative mt-3 overflow-hidden rounded-xl border border-[#0055ff]/30 bg-gradient-to-br from-[#070d1f] via-[#0c1630] to-[#111f45] p-3 text-white shadow-inner">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-10 right-6 h-24 w-24 rounded-full bg-[#0055ff]/35 blur-2xl"
                    />
                    <div className="relative z-10 flex items-center justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="inline-flex items-center gap-1.5 rounded-full border border-[#0055ff]/40 bg-[#0055ff]/20 px-2 py-0.5 font-mono text-[9.5px] font-semibold text-[#93c5fd]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#34d399]" />
                          Ubuntu 24.04 · :4096
                        </div>
                        <div className="mt-1.5 font-display text-[14px] font-bold leading-snug text-white sm:text-[15px]">
                          OpenCode v1.19.4 + Glisse UI
                        </div>
                        <p className="mt-0.5 text-[10.5px] leading-snug text-slate-300">
                          PRoot workspace with twin Glass header, calm Home &amp; Vault:
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1">
                          {["ChatGPT", "Gemini", "AGY", "Claude", "Copilot"].map((eng) => (
                            <span
                              key={eng}
                              className="rounded border border-white/15 bg-white/[0.07] px-1.5 py-0.5 font-mono text-[9px] font-medium text-slate-100"
                            >
                              {eng}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Real Hardware Screenshot Inside Beveled Phone Frame */}
                      <div className="w-[54px] shrink-0 rotate-[-2deg] rounded-[12px] border border-white/25 bg-[#060911] p-[2.5px] shadow-[0_12px_24px_rgba(0,85,255,0.4)] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:rotate-0 sm:w-[60px]">
                        <Image
                          src="/images/pocket-shots/home-dark.png"
                          alt="KodoPocket Obsidian Home UI"
                          width={164}
                          height={366}
                          sizes="64px"
                          priority
                          className="hidden aspect-[1080/2412] w-full rounded-[9.5px] object-cover dark:block"
                        />
                        <Image
                          src="/images/pocket-shots/home-light.png"
                          alt="KodoPocket Paper Light Home UI"
                          width={164}
                          height={366}
                          sizes="64px"
                          priority
                          className="block aspect-[1080/2412] w-full rounded-[9.5px] object-cover dark:hidden"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Concise Capabilities */}
                  <ul className="mt-3 space-y-1.5 text-[12px] text-[var(--text-primary)] sm:text-[12.5px]">
                    <li className="flex items-start gap-2">
                      <MochiCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0055ff] dark:text-[#60a5fa]" />
                      <span>Boots Ubuntu 24.04.5 PRoot + OpenCode locally (API 28)</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <MochiCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0055ff] dark:text-[#60a5fa]" />
                      <span>ChatGPT Go/Plus/Pro, Gemini, Antigravity, Claude &amp; Copilot</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <MochiCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0055ff] dark:text-[#60a5fa]" />
                      <span>
                        Package <code className="font-mono text-[11.5px]">{KODOPOCKET_PRODUCT.packageName}</code> ·{" "}
                        {KODOPOCKET_PRODUCT.sizeLabel}
                      </span>
                    </li>
                  </ul>
                </div>

                {/* Responsive CTA Bar */}
                <div className="relative z-10 mt-4 grid grid-cols-1 gap-2 border-t border-[var(--panel-border)] pt-3.5 min-[430px]:grid-cols-2 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
                  <Link
                    href="/pocket"
                    data-kubai-trigger
                    className="kr-para kr-para-interactive justify-center bg-[#0055ff] px-3 py-2 text-[12.5px] font-semibold text-white hover:brightness-110 sm:px-4 sm:text-[13px]"
                  >
                    <span className="kr-unskew gap-1.5 whitespace-nowrap">
                      <span>Open KodoPocket</span>
                      <KubaiIcon name="arrow-right" mode="line" size={14} trigger="parent" />
                    </span>
                  </Link>
                  <a
                    href={KODOPOCKET_PRODUCT.apkHref}
                    download
                    className="kr-para kr-para-interactive justify-center bg-[var(--page-bg)] px-3 py-2 text-[12.5px] font-semibold text-[var(--text-primary)] sm:px-3.5 sm:text-[13px]"
                  >
                    <span className="kr-unskew gap-1.5 whitespace-nowrap">
                      <MochiDownload className="h-3.5 w-3.5 shrink-0 text-[#0055ff] dark:text-[#60a5fa]" />
                      <span>APK v{KODOPOCKET_PRODUCT.version}</span>
                    </span>
                  </a>
                </div>
              </div>
            </article>
          </div>
        </section>
      </div>

      {/* Interactive Mode Switcher, Spec Diff Matrix & Ecosystem Engines */}
      <GatewayPortalShowcase />
    </div>
  );
}
