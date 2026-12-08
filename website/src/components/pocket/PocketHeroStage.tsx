"use client";

import { useState } from "react";
import Link from "next/link";
import { KodoPocketLogoMark } from "@/components/icons/BrandMarks";
import { MochiDownload } from "@/components/icons/MochiIcons";
import { PocketRigCanvas } from "@/components/pocket/PocketRigCanvas";
import { KODOPOCKET_PRODUCT } from "@/data/kodopocket";
import { KubaiIcon } from "@/lib/kubai";
import { TrazoCrayonUnderline, TrazoCurlyArrow } from "@/lib/trazo";

const KEYCAPS = [
  "Ubuntu 24.04.5",
  "API 28 execve",
  "6 Flagship Auth",
  "Phone MCP :4097",
  "Glisse Glass",
] as const;

export function PocketHeroStage() {
  const [copiedCmd, setCopiedCmd] = useState(false);

  const installCmd = `adb install -r kodopocket-v${KODOPOCKET_PRODUCT.version}-arm64.apk`;

  const copyCommand = async () => {
    try {
      await navigator.clipboard.writeText(installCmd);
      setCopiedCmd(true);
      setTimeout(() => setCopiedCmd(false), 1800);
    } catch {
      setCopiedCmd(false);
    }
  };

  return (
    <section className="relative overflow-hidden pb-10 pt-20 sm:pb-12 sm:pt-[84px] lg:flex lg:min-h-[min(calc(100svh-1rem),760px)] lg:flex-col lg:justify-center lg:pb-8 lg:pt-[78px]">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Minimal Gateway Breadcrumb + Package Pill matching KodoRun clarity */}
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2.5 lg:mb-4">
          <Link
            href="/"
            className="kr-para kr-para-interactive bg-[var(--panel-bg)]/90 px-3 py-1 font-mono text-[11px] font-semibold text-[var(--text-secondary)] backdrop-blur-md hover:text-[var(--text-primary)]"
          >
            <span className="kr-unskew inline-flex items-center gap-2">
              <span>← All Projects</span>
              <span className="opacity-35">/</span>
              <span className="text-[var(--accent)]">KodoPocket</span>
            </span>
          </Link>

          <span className="kr-para bg-[var(--panel-bg)]/90 px-3 py-1 font-mono text-[11px] font-semibold text-[var(--text-primary)] backdrop-blur-md">
            <span className="kr-unskew inline-flex items-center gap-2">
              <KodoPocketLogoMark className="h-4 w-4" />
              <span>
                {KODOPOCKET_PRODUCT.packageName} · v{KODOPOCKET_PRODUCT.version}
              </span>
            </span>
          </span>
        </div>

        <div className="grid grid-cols-1 items-center gap-7 lg:grid-cols-12 lg:gap-8">
          {/* Left: Editorial Pitch + Interactive Install Command & Parallelogram CTAs */}
          <div className="lg:col-span-6">
            <div className="mb-2.5 inline-flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[var(--emerald)]" aria-hidden="true" />
              <span className="relative inline-block">
                <span className="font-mono text-[11px] font-bold uppercase tracking-[0.11em] text-[var(--text-primary)]">
                  Standalone Android APK · API 28 PRoot
                </span>
                <TrazoCrayonUnderline color="#10b981" variant="wave" className="mt-0.5" />
              </span>
            </div>

            <h1 className="font-display text-[2.2rem] font-bold leading-[1.03] tracking-[-0.04em] text-[var(--text-primary)] sm:text-[2.85rem] xl:text-[3.25rem]">
              Full Ubuntu 24.04 +{" "}
              <span className="tone-2">OpenCode inside your pocket.</span>
            </h1>

            <p className="mt-3 max-w-xl text-[14px] leading-[1.58] text-[var(--text-secondary)] sm:text-[15px]">
              {KODOPOCKET_PRODUCT.subheadline}{" "}
              <span className="font-semibold text-[var(--text-primary)]">
                Zero PC, zero SSH setup:
              </span>{" "}
              <code className="whitespace-nowrap rounded bg-[var(--panel-bg)]/90 px-1.5 py-0.5 font-mono text-[12.5px] text-[var(--accent)]">
                :4096 SSE
              </code>{" "}
              +{" "}
              <code className="whitespace-nowrap rounded bg-[var(--panel-bg)]/90 px-1.5 py-0.5 font-mono text-[12.5px] text-[var(--emerald)]">
                PhoneBridge :4097
              </code>{" "}
              on-device.
            </p>

            {/* Interactive Copyable adb Box + Parallelogram CTAs with TrazoCurlyArrow */}
            <div className="relative mt-4 flex flex-col gap-2.5">
              <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
                <a
                  href={KODOPOCKET_PRODUCT.apkHref}
                  download
                  className="kr-para kr-para-interactive bg-[#0055ff] px-3.5 py-2.5 text-xs font-bold text-white sm:px-4 sm:text-[13px]"
                >
                  <span className="kr-unskew inline-flex items-center gap-1.5 whitespace-nowrap">
                    <MochiDownload className="h-4 w-4 shrink-0 text-white" />
                    <span>Download APK ({KODOPOCKET_PRODUCT.sizeLabel})</span>
                  </span>
                </a>

                <div className="hidden items-center xl:inline-flex" aria-hidden="true">
                  <TrazoCurlyArrow size={24} rotate={-14} className="text-[var(--accent)]" />
                </div>

                <a
                  href="#architecture"
                  className="kr-para kr-para-interactive bg-[var(--panel-bg)] px-3.5 py-2.5 text-xs font-bold text-[var(--text-primary)] sm:text-[13px]"
                >
                  <span className="kr-unskew inline-flex items-center gap-1.5 whitespace-nowrap">
                    <KubaiIcon name="layers" mode="line" size={14} color="var(--accent)" />
                    <span>Architecture</span>
                  </span>
                </a>

                <a
                  href="#glisse-ui"
                  className="kr-para kr-para-interactive bg-[var(--panel-bg)] px-3.5 py-2.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] sm:text-[13px]"
                >
                  <span className="kr-unskew whitespace-nowrap">Glisse UI</span>
                </a>
              </div>

              {/* Copyable adb Sideload Strip (mobile-safe truncation so Copy button never clips) */}
              <div className="flex w-full max-w-[445px]">
                <button
                  type="button"
                  onClick={copyCommand}
                  className="kr-para kr-para-interactive group flex w-full min-w-0 bg-[var(--panel-bg)]/95 px-3.5 py-2 text-left backdrop-blur-md"
                >
                  <span className="kr-unskew flex w-full min-w-0 items-center justify-between gap-2.5">
                    <span className="flex min-w-0 flex-1 items-center gap-2">
                      <span className="shrink-0 font-mono text-xs font-bold text-[var(--emerald)]">
                        $
                      </span>
                      <code className="min-w-0 flex-1 truncate font-mono text-[11px] font-semibold text-[var(--text-primary)] sm:text-xs">
                        {installCmd}
                      </code>
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded bg-[var(--accent-soft)] px-2 py-0.5 font-mono text-[10px] font-bold text-[var(--accent)]">
                      <KubaiIcon
                        name={copiedCmd ? "check" : "copy"}
                        mode="line"
                        size={11}
                        color="var(--accent)"
                      />
                      {copiedCmd ? "Copied" : "Copy"}
                    </span>
                  </span>
                </button>
              </div>
            </div>

            {/* KodoRun Keycap Specs Strip */}
            <div className="mt-4 flex flex-wrap gap-1.5">
              {KEYCAPS.map((cap) => (
                <span key={cap} className="kr-keycap !text-[10px]">
                  <span>{cap}</span>
                </span>
              ))}
            </div>
          </div>

          {/* Right: Heavyweight 3D Orthographic KodoPocket Hardware & Loopback Rig */}
          <div className="lg:col-span-6">
            <PocketRigCanvas />
          </div>
        </div>
      </div>
    </section>
  );
}
