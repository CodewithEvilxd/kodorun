"use client";

import { useState } from "react";
import { KodoPocketLogoMark } from "@/components/icons/BrandMarks";
import {
  MochiCheck,
  MochiDownload,
  MochiGithub,
  MochiLock,
  MochiRocket,
} from "@/components/icons/MochiIcons";
import { KODOPOCKET_PRODUCT } from "@/data/kodopocket";
import { KubaiIcon } from "@/lib/kubai";
import {
  TrazoCrayonUnderline,
  TrazoDownArrow,
  TrazoRocket,
} from "@/lib/trazo";

const SIDELOAD_STEPS = [
  {
    step: "01",
    title: "Download Signed APK",
    desc: `Fetch kodopocket-v${KODOPOCKET_PRODUCT.version}-arm64.apk (${KODOPOCKET_PRODUCT.sizeLabel}) and verify the SHA-256 checksum above.`,
  },
  {
    step: "02",
    title: "Allow Unknown Apps",
    desc: "Grant your browser or file manager install permission cleanly on Android 8.0+ (API 26+) arm64.",
  },
  {
    step: "03",
    title: "Boot Ubuntu 24.04.5",
    desc: "First launch unpacks the verified Ubuntu arm64 rootfs, synthetic /proc files, and OpenCode v1.19.4.",
  },
  {
    step: "04",
    title: "Connect AI & Code",
    desc: "Sign into ChatGPT Go/Plus, Gemini, Claude, Antigravity, or Copilot once and start coding in ~/work.",
  },
] as const;

export function PocketReleaseAndCaptures() {
  const [copiedSha, setCopiedSha] = useState(false);

  const copySha = async () => {
    try {
      await navigator.clipboard.writeText(KODOPOCKET_PRODUCT.sha256);
      setCopiedSha(true);
      setTimeout(() => setCopiedSha(false), 1800);
    } catch {
      setCopiedSha(false);
    }
  };

  return (
    <section id="release-apk" className="scroll-mt-24 relative py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="kr-para bg-[var(--emerald-soft)] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--emerald)]">
              <span className="kr-unskew inline-flex items-center gap-1.5">
                <MochiLock className="h-3.5 w-3.5" />
                Signed Release Build · v{KODOPOCKET_PRODUCT.version}
              </span>
            </span>
            <h2 className="mt-4 font-display text-[2.1rem] font-bold leading-[1.08] tracking-[-0.04em] text-[var(--text-primary)] sm:text-[2.75rem]">
              Install KodoPocket on Android.{" "}
              <span className="relative inline-block tone-2">
                Verified binary &amp; SHA-256.
                <TrazoCrayonUnderline color="#0055ff" variant="wave" className="mt-0.5" />
              </span>
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
            Zero trackers, reproducible Gradle release build for <code className="font-mono">{KODOPOCKET_PRODUCT.arch}</code>, signed and checksummed below.
          </p>
        </div>

        {/* Dedicated Spacious Release APK Vault Card */}
        <div className="kr-box-3d relative mt-10 bg-[var(--panel-bg)] p-2">
          <div className="pointer-events-none absolute -right-4 -top-6 z-20 hidden sm:block" aria-hidden="true">
            <TrazoRocket size={48} rotate={14} />
          </div>
          <div className="pointer-events-none absolute -bottom-6 left-10 z-20 hidden sm:block" aria-hidden="true">
            <TrazoDownArrow size={36} rotate={-8} />
          </div>

          <div className="drafting-grid relative overflow-hidden rounded-[12px] border border-[var(--panel-border)] p-6 sm:p-8">
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-7">
                <div className="flex flex-wrap items-center gap-3.5">
                  <KodoPocketLogoMark className="h-11 w-11 shrink-0" />
                  <div>
                    <div className="font-display text-2xl font-bold text-[var(--text-primary)]">
                      KodoPocket v{KODOPOCKET_PRODUCT.version}
                    </div>
                    <div className="font-mono text-xs text-[var(--text-secondary)]">
                      {KODOPOCKET_PRODUCT.packageName} · {KODOPOCKET_PRODUCT.arch} · targetSdk 28
                    </div>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-[var(--panel-border)] bg-[var(--panel-bg)]/95 px-4 py-3 font-mono text-xs">
                    <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-[var(--text-tertiary)]">
                      <MochiCheck className="h-3.5 w-3.5 text-[var(--emerald)]" />
                      <span>Exact File Size</span>
                    </div>
                    <div className="mt-1 font-bold text-[var(--text-primary)]">
                      {KODOPOCKET_PRODUCT.sizeLabel} ({KODOPOCKET_PRODUCT.bytes.toLocaleString("en-US")} bytes)
                    </div>
                  </div>

                  <div className="rounded-xl border border-[var(--panel-border)] bg-[var(--panel-bg)]/95 px-4 py-3 font-mono text-xs">
                    <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-[var(--text-tertiary)]">
                      <MochiRocket className="h-3.5 w-3.5 text-[var(--accent)]" />
                      <span>Included Runtime</span>
                    </div>
                    <div className="mt-1 font-bold text-[var(--text-primary)]">
                      PRoot + Ubuntu 24.04.5 + OpenCode 1.19.4
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#0b0d12] p-4 font-mono text-[11px]">
                  <div className="flex items-center justify-between gap-2 text-slate-400">
                    <span>SHA-256 VERIFICATION DIGEST</span>
                    <button
                      type="button"
                      onClick={copySha}
                      className="inline-flex items-center gap-1 text-[#60a5fa] hover:text-white"
                    >
                      <KubaiIcon name={copiedSha ? "check" : "copy"} mode="line" size={12} />
                      <span>{copiedSha ? "Copied!" : "Copy SHA-256"}</span>
                    </button>
                  </div>
                  <div className="mt-1.5 break-all leading-relaxed text-[#a5f3fc]">
                    {KODOPOCKET_PRODUCT.sha256}
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-3.5 lg:col-span-5 lg:items-end">
                <div className="kr-box-3d w-full bg-[var(--panel-bg)]/95 p-5 sm:p-6">
                  <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--accent)]">
                    Direct Release Download
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                    Downloads straight from local release host (<code className="font-mono">/downloads/kodopocket-v1.1.0-arm64.apk</code>).
                  </p>
                  <div className="mt-5 flex flex-col gap-3">
                    <a
                      href={KODOPOCKET_PRODUCT.apkHref}
                      download
                      className="kr-para kr-para-interactive justify-center bg-[#0055ff] px-6 py-3.5 text-sm font-bold text-white"
                    >
                      <span className="kr-unskew inline-flex items-center gap-2">
                        <MochiDownload className="h-4 w-4 text-white" />
                        <span>Download APK v{KODOPOCKET_PRODUCT.version} ({KODOPOCKET_PRODUCT.sizeLabel})</span>
                      </span>
                    </a>

                    <a
                      href={KODOPOCKET_PRODUCT.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="kr-para kr-para-interactive justify-center bg-[var(--page-bg)] px-5 py-3 text-sm font-bold text-[var(--text-primary)]"
                    >
                      <span className="kr-unskew inline-flex items-center gap-2">
                        <MochiGithub className="h-4 w-4" />
                        <span>Inspect Kotlin Source on GitHub</span>
                      </span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 4 Sideload Step Cards */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SIDELOAD_STEPS.map((item) => (
            <div
              key={item.step}
              className="kr-box-3d kr-box-3d-hover bg-[var(--panel-bg)] p-5"
            >
              <span className="kr-para bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-[10.5px] font-bold text-[var(--accent)]">
                <span className="kr-unskew">Step {item.step}</span>
              </span>
              <h3 className="mt-3 font-display text-base font-bold text-[var(--text-primary)]">
                {item.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
