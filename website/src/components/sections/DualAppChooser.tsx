import Link from "next/link";

import { KodoPocketLogoMark, KodoRunLogoMark } from "@/components/icons/BrandMarks";
import { MochiCheck, MochiDownload, MochiPhone, MochiPlug } from "@/components/icons/MochiIcons";
import { ANDROID_APK, KODORUN_PRODUCT } from "@/data/kodorun";
import { KODOPOCKET_PRODUCT } from "@/data/kodopocket";

export function DualAppChooser() {
  return (
    <section
      id="apps"
      aria-label="Choose between KodoRun and KodoPocket"
      className="relative z-10 mx-auto max-w-6xl px-4 pb-10 pt-2 sm:px-6 lg:px-8"
    >
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-[var(--panel-border)] bg-[var(--panel-bg)]/90 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--accent)]">
            Two Separate Apps · One Dev Ecosystem
          </span>
          <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            Pick how you want to code from your phone.
          </h2>
        </div>
        <p className="max-w-md text-sm text-[var(--text-secondary)]">
          Both apps ship as completely independent Android APKs — choose workstation remote control or standalone on-device Ubuntu.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Option 1: KodoRun (PC / Mac Bridge) */}
        <article className="pl-tray group flex flex-col justify-between">
          <div className="pl-panel flex h-full flex-col justify-between p-6 sm:p-7">
            <div>
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[var(--panel-border)] bg-[var(--page-bg)] p-1.5 shadow-sm">
                    <KodoRunLogoMark className="h-11 w-11" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-xl font-bold text-[var(--text-primary)]">
                        KodoRun
                      </h3>
                      <span className="rounded-full border border-[var(--emerald)]/35 bg-[var(--emerald)]/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--emerald)]">
                        v{ANDROID_APK.version}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-[var(--text-secondary)]">
                      Option 01 · Remote Bridge to PC / Mac
                    </p>
                  </div>
                </div>
                <span className="hidden items-center gap-1 rounded-full border border-[var(--panel-border)] px-2.5 py-1 font-mono text-[10px] text-[var(--text-secondary)] sm:inline-flex">
                  <MochiPlug className="h-3.5 w-3.5 text-[var(--accent)]" />
                  Needs Host CLI
                </span>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                Control Claude Code, Codex, Cursor, Gemini CLI, and Antigravity running on your computer over encrypted XChaCha20 V2 WebSockets with a 24fps Rust PTY.
              </p>

              <ul className="mt-4 space-y-2 text-xs text-[var(--text-primary)]">
                <li className="flex items-center gap-2">
                  <MochiCheck className="h-4 w-4 shrink-0 text-[var(--emerald)]" />
                  <span>Full laptop CPU, RAM, Docker &amp; localhost port forwarding</span>
                </li>
                <li className="flex items-center gap-2">
                  <MochiCheck className="h-4 w-4 shrink-0 text-[var(--emerald)]" />
                  <span>One-command pairing via <code className="font-mono">{KODORUN_PRODUCT.cliCommand}</code></span>
                </li>
                <li className="flex items-center gap-2">
                  <MochiCheck className="h-4 w-4 shrink-0 text-[var(--emerald)]" />
                  <span>Package <code className="font-mono">dev.kodorun.app</code> · Android {ANDROID_APK.sizeLabel}</span>
                </li>
              </ul>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[var(--panel-border)] pt-5">
              <a
                href={ANDROID_APK.href}
                download
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--text-primary)] px-4 py-2.5 text-sm font-semibold text-[var(--page-bg)] transition-transform hover:-translate-y-0.5"
              >
                <MochiDownload className="h-4 w-4" />
                <span>Download KodoRun APK</span>
              </a>
              <Link
                href="/install"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--panel-border)] bg-[var(--page-bg)] px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)]"
              >
                <span>KodoRun Setup &amp; Docs →</span>
              </Link>
            </div>
          </div>
        </article>

        {/* Option 2: KodoPocket (Standalone On-Device) */}
        <article className="pl-tray group flex flex-col justify-between">
          <div className="pl-panel relative flex h-full flex-col justify-between overflow-hidden p-6 sm:p-7">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-14 -top-14 h-40 w-40 rounded-full bg-[#0055ff]/15 blur-3xl"
            />
            <div>
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#0055ff]/30 bg-[#0b1120] p-1 shadow-sm">
                    <KodoPocketLogoMark className="h-11 w-11" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-xl font-bold text-[var(--text-primary)]">
                        {KODOPOCKET_PRODUCT.name}
                      </h3>
                      <span className="rounded-full bg-[#0055ff] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-white">
                        v{KODOPOCKET_PRODUCT.version} · NEW
                      </span>
                    </div>
                    <p className="text-xs font-medium text-[#0055ff] dark:text-[#60a5fa]">
                      Option 02 · 100% Standalone On-Device
                    </p>
                  </div>
                </div>
                <span className="hidden items-center gap-1 rounded-full border border-[#0055ff]/30 bg-[#0055ff]/10 px-2.5 py-1 font-mono text-[10px] text-[#0055ff] dark:text-[#60a5fa] sm:inline-flex">
                  <MochiPhone className="h-3.5 w-3.5" />
                  No PC Needed
                </span>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                Self-contained Android coding agent powered by an embedded Ubuntu 24.04 proot + OpenCode runtime with multi-account sign-in and Apple iOS 26 Glisse Liquid Glass UI.
              </p>

              <ul className="mt-4 space-y-2 text-xs text-[var(--text-primary)]">
                <li className="flex items-center gap-2">
                  <MochiCheck className="h-4 w-4 shrink-0 text-[#0055ff] dark:text-[#60a5fa]" />
                  <span>Runs Ubuntu 24.04 proot + OpenCode directly inside Android</span>
                </li>
                <li className="flex items-center gap-2">
                  <MochiCheck className="h-4 w-4 shrink-0 text-[#0055ff] dark:text-[#60a5fa]" />
                  <span>Sign in with ChatGPT Go/Plus/Pro, Gemini Pro/Ultra, Antigravity, Claude, Copilot &amp; 50+ providers</span>
                </li>
                <li className="flex items-center gap-2">
                  <MochiCheck className="h-4 w-4 shrink-0 text-[#0055ff] dark:text-[#60a5fa]" />
                  <span>Apple iOS 26 Glisse Liquid Glass Dock, Multi-Account Vault &amp; Light/Dark themes</span>
                </li>
                <li className="flex items-center gap-2">
                  <MochiCheck className="h-4 w-4 shrink-0 text-[#0055ff] dark:text-[#60a5fa]" />
                  <span>Package <code className="font-mono">{KODOPOCKET_PRODUCT.packageName}</code> · Android {KODOPOCKET_PRODUCT.sizeLabel}</span>
                </li>
              </ul>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[var(--panel-border)] pt-5">
              <Link
                href="/pocket"
                className="inline-flex items-center gap-2 rounded-xl bg-[#0055ff] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-transform hover:-translate-y-0.5 hover:bg-[#0044d6]"
              >
                <span>Open KodoPocket Page →</span>
              </Link>
              <a
                href={KODOPOCKET_PRODUCT.apkHref}
                download
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--panel-border)] bg-[var(--page-bg)] px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[#0055ff]"
              >
                <MochiDownload className="h-4 w-4 text-[#0055ff] dark:text-[#60a5fa]" />
                <span>APK ({KODOPOCKET_PRODUCT.sizeLabel})</span>
              </a>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
