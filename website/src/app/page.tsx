import Link from "next/link";
import { ScrollBackdropLayer } from "@/components/layout/ScrollBackdropLayer";
import { KodoPocketLogoMark, KodoRunLogoMark } from "@/components/icons/BrandMarks";
import { MochiCheck, MochiDownload, MochiPhone, MochiPlug } from "@/components/icons/MochiIcons";
import { KubaiIcon } from "@/lib/kubai";
import { ANDROID_APK, KODORUN_PRODUCT } from "@/data/kodorun";
import { KODOPOCKET_PRODUCT } from "@/data/kodopocket";

export default function HomePage() {
  return (
    <div id="overview" className="relative min-h-[calc(100vh-4rem)] overflow-hidden bg-[var(--page-bg)]">
      <ScrollBackdropLayer />

      <section
        aria-label="Choose a project"
        className="relative z-10 mx-auto flex min-h-[calc(100vh-4rem)] max-w-6xl flex-col justify-center px-4 pb-16 pt-28 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-2xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--panel-border)] bg-[var(--panel-bg)]/90 px-3.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.09em] text-[var(--accent)] backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-[var(--emerald)]" aria-hidden="true" />
            <span>Kodo Suite · Select Your App</span>
          </div>

          <h1 className="mt-4 font-display text-[2.2rem] font-bold leading-[1.06] tracking-[-0.035em] text-[#090d16] [text-shadow:0_1px_12px_rgba(255,255,255,0.65)] dark:text-white dark:[text-shadow:0_4px_24px_rgba(4,9,20,0.92)] sm:text-[3.1rem]">
            Choose your AI coding runtime.
          </h1>

          <p className="mt-3 text-[15px] leading-relaxed text-[#1e293b] [text-shadow:0_1px_10px_rgba(255,255,255,0.72)] dark:text-[#d5e0f0] dark:[text-shadow:0_2px_16px_rgba(4,9,20,0.9)] sm:text-[16.5px]">
            Two separate open-source projects inside one ecosystem. Pick the one you want to inspect and download.
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-2 lg:gap-8">
          {/* Option 1: KodoRun */}
          <article className="pl-tray group flex flex-col justify-between transition-transform duration-200 hover:-translate-y-1">
            <div className="pl-panel flex h-full flex-col justify-between p-6 sm:p-8">
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[var(--panel-border)] bg-[var(--page-bg)] p-1.5 shadow-sm">
                      <KodoRunLogoMark className="h-11 w-11" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                          KodoRun
                        </h2>
                        <span className="rounded-full border border-[var(--emerald)]/35 bg-[var(--emerald)]/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--emerald)]">
                          v{ANDROID_APK.version}
                        </span>
                      </div>
                      <p className="text-xs font-medium text-[var(--text-secondary)]">
                        Project 01 · Remote Bridge to PC / Mac
                      </p>
                    </div>
                  </div>
                  <span className="hidden items-center gap-1 rounded-full border border-[var(--panel-border)] px-2.5 py-1 font-mono text-[10px] text-[var(--text-secondary)] sm:inline-flex">
                    <MochiPlug className="h-3.5 w-3.5 text-[var(--accent)]" />
                    Host CLI
                  </span>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                  Control Claude Code, Codex, Cursor, Gemini CLI, and Antigravity running on your computer over encrypted XChaCha20 V2 WebSockets with a 24fps Rust PTY.
                </p>

                <ul className="mt-4 space-y-2 text-xs text-[var(--text-primary)]">
                  <li className="flex items-center gap-2">
                    <MochiCheck className="h-4 w-4 shrink-0 text-[var(--emerald)]" />
                    <span>24fps Rust wezterm PTY + CodeMirror + Git diffs &amp; HTTP port inspector</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <MochiCheck className="h-4 w-4 shrink-0 text-[var(--emerald)]" />
                    <span>Zero-knowledge relay via <code className="font-mono">{KODORUN_PRODUCT.cliCommand}</code></span>
                  </li>
                  <li className="flex items-center gap-2">
                    <MochiCheck className="h-4 w-4 shrink-0 text-[var(--emerald)]" />
                    <span>Package <code className="font-mono">{ANDROID_APK.packageId}</code> · {ANDROID_APK.sizeLabel}</span>
                  </li>
                </ul>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[var(--panel-border)] pt-5">
                <Link
                  href="/kodorun"
                  data-kubai-trigger
                  className="kr-para kr-para-interactive bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white hover:brightness-110"
                >
                  <span className="kr-unskew gap-2">
                    <span>Open KodoRun</span>
                    <KubaiIcon name="arrow-right" mode="line" size={15} trigger="parent" />
                  </span>
                </Link>
                <a
                  href={ANDROID_APK.href}
                  download={ANDROID_APK.fileName}
                  className="kr-para kr-para-interactive bg-[var(--page-bg)] px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)]"
                >
                  <span className="kr-unskew gap-1.5">
                    <MochiDownload className="h-4 w-4" />
                    <span>APK v{ANDROID_APK.version}</span>
                  </span>
                </a>
              </div>
            </div>
          </article>

          {/* Option 2: KodoPocket */}
          <article className="pl-tray group flex flex-col justify-between transition-transform duration-200 hover:-translate-y-1">
            <div className="pl-panel relative flex h-full flex-col justify-between overflow-hidden p-6 sm:p-8">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-14 -top-14 h-44 w-44 rounded-full bg-[#0055ff]/18 blur-3xl"
              />
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#0055ff]/35 bg-[#0b1120] p-1 shadow-sm">
                      <KodoPocketLogoMark className="h-11 w-11" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                          {KODOPOCKET_PRODUCT.name}
                        </h2>
                        <span className="rounded-full bg-[#0055ff] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-white">
                          v{KODOPOCKET_PRODUCT.version} · NEW
                        </span>
                      </div>
                      <p className="text-xs font-medium text-[#0055ff] dark:text-[#60a5fa]">
                        Project 02 · 100% Standalone On-Device
                      </p>
                    </div>
                  </div>
                  <span className="hidden items-center gap-1 rounded-full border border-[#0055ff]/35 bg-[#0055ff]/10 px-2.5 py-1 font-mono text-[10px] text-[#0055ff] dark:text-[#60a5fa] sm:inline-flex">
                    <MochiPhone className="h-3.5 w-3.5" />
                    No PC Needed
                  </span>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                  Self-contained Android coding agent with Ubuntu 24.04 PRoot + OpenCode v1.19.4, Multi-Account OAuth Vault, Phone MCP, and Apple iOS 26 Glisse Liquid Glass UI.
                </p>

                <ul className="mt-4 space-y-2 text-xs text-[var(--text-primary)]">
                  <li className="flex items-center gap-2">
                    <MochiCheck className="h-4 w-4 shrink-0 text-[#0055ff] dark:text-[#60a5fa]" />
                    <span>Runs Ubuntu 24.04.5 PRoot + OpenCode directly inside Android (API 28)</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <MochiCheck className="h-4 w-4 shrink-0 text-[#0055ff] dark:text-[#60a5fa]" />
                    <span>Sign in with ChatGPT Go/Plus/Pro, Gemini, Antigravity, Claude &amp; Copilot</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <MochiCheck className="h-4 w-4 shrink-0 text-[#0055ff] dark:text-[#60a5fa]" />
                    <span>
                      Package <code className="font-mono">{KODOPOCKET_PRODUCT.packageName}</code> ·{" "}
                      {KODOPOCKET_PRODUCT.sizeLabel} ({KODOPOCKET_PRODUCT.bytes.toLocaleString("en-US")} B)
                    </span>
                  </li>
                </ul>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[var(--panel-border)] pt-5">
                <Link
                  href="/pocket"
                  data-kubai-trigger
                  className="kr-para kr-para-interactive bg-[#0055ff] px-5 py-2.5 text-sm font-semibold text-white hover:brightness-110"
                >
                  <span className="kr-unskew gap-2">
                    <span>Open KodoPocket</span>
                    <KubaiIcon name="arrow-right" mode="line" size={15} trigger="parent" />
                  </span>
                </Link>
                <a
                  href={KODOPOCKET_PRODUCT.apkHref}
                  download
                  className="kr-para kr-para-interactive bg-[var(--page-bg)] px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)]"
                >
                  <span className="kr-unskew gap-1.5">
                    <MochiDownload className="h-4 w-4 text-[#0055ff] dark:text-[#60a5fa]" />
                    <span>APK v{KODOPOCKET_PRODUCT.version}</span>
                  </span>
                </a>
              </div>
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}
