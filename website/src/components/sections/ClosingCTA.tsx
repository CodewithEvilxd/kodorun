"use client";

import Link from "next/link";
import { KODORUN_PRODUCT } from "@/data/kodorun";
import { MochiRocketPixel } from "@/components/icons/MochiIcons";
import { KubaiIcon } from "@/lib/kubai";
import {
  TrazoPaperPlane,
  TrazoTape,
  TrazoDottedTrail,
  TrazoCrayonUnderline,
} from "@/lib/trazo";
import {
  ClaudeBrandIcon,
  CodexBrandIcon,
  OpenCodeBrandIcon,
  CursorBrandIcon,
  GeminiBrandIcon,
  AntigravityBrandIcon,
  GitHubBrandIcon,
  KodoRunLogoMark,
} from "@/components/icons/BrandMarks";

export function ClosingCTA() {
  return (
    <section className="py-20 sm:py-28">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="relative">
          <span
            className="absolute -top-5 left-6 z-20 hidden cursor-pointer sm:inline-block"
            aria-hidden="true"
          >
            <TrazoTape size={50} rotate={-22} />
          </span>
          {/* Paired flight path: DottedTrail launching PaperPlane top-right */}
          <span
            className="absolute -top-6 right-16 z-20 hidden cursor-pointer sm:inline-block"
            aria-hidden="true"
          >
            <TrazoDottedTrail size={46} rotate={-4} />
          </span>
          <span
            className="absolute -top-8 right-5 z-20 hidden cursor-pointer sm:inline-block"
            aria-hidden="true"
          >
            <TrazoPaperPlane size={46} rotate={0} />
          </span>
          <div className="relative overflow-hidden rounded-3xl border border-[var(--panel-border)] bg-[var(--panel-bg)] px-6 py-12 text-center shadow-[0_24px_56px_-26px_rgba(15,23,42,0.22)] sm:px-12 sm:py-16">
            <div className="pixel-grid pointer-events-none absolute inset-0 opacity-65" aria-hidden="true" />

            <div className="relative mx-auto max-w-2xl">
              <div className="mx-auto mb-6 flex items-center justify-center gap-3.5 text-[var(--text-secondary)]">
                <ClaudeBrandIcon className="h-4 w-4" />
                <CodexBrandIcon className="h-4 w-4" />
                <OpenCodeBrandIcon className="h-4 w-4" />
                <KodoRunLogoMark className="mx-1 h-11 w-11 shrink-0" />
                <CursorBrandIcon className="h-4 w-4" />
                <GeminiBrandIcon className="h-4 w-4" />
                <AntigravityBrandIcon className="h-4 w-4" />
              </div>

              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.09em] text-[var(--accent)]">
                {KODORUN_PRODUCT.domain} · MIT Open Source
              </p>

              <h2 className="mt-3 font-display text-[2rem] font-semibold leading-[1.06] tracking-[-0.045em] text-[var(--text-primary)] sm:text-[3rem]">
                Ship from the train.
                <br />
                <span className="tone-2 relative inline-block">
                  Compile on your rig.
                  <TrazoCrayonUnderline variant="wave" color="var(--accent)" className="mt-0.5 opacity-80" />
                </span>
              </h2>

              <p className="mx-auto mt-4 max-w-xl text-[15px] leading-[1.68] text-[var(--text-secondary)]">
                Start with one workstation and one CLI command. Keep your agents, Rust PTY, Git diffs, and dev servers encrypted end to end.
              </p>

              <div className="mt-8 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
                <Link
                  href="/install"
                  data-kubai-trigger
                  className="kr-para kr-para-interactive w-full justify-center bg-[var(--accent)] px-6 py-3 text-[14px] font-semibold text-white hover:brightness-110 sm:w-auto"
                >
                  <span className="kr-unskew gap-2">
                    <MochiRocketPixel size={18} primaryColor="#ffffff" />
                    <span>Get Started with KodoRun</span>
                    <KubaiIcon name="arrow-right" mode="line" size={16} trigger="parent" />
                  </span>
                </Link>

                <a
                  href={KODORUN_PRODUCT.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="kr-para kr-para-interactive w-full justify-center bg-[var(--page-bg)] px-6 py-3 text-[14px] font-semibold text-[var(--text-primary)] sm:w-auto"
                >
                  <span className="kr-unskew gap-2">
                    <GitHubBrandIcon className="h-4 w-4" />
                    <span>Inspect Monorepo Source</span>
                  </span>
                </a>
              </div>

              <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-[var(--subtle-divide)] pt-5 text-left font-mono text-[11px] text-[var(--text-tertiary)] sm:flex-row">
                <span className="uppercase tracking-[0.08em]">
                  FIG. 01 — V2 E2EE BRIDGE · {KODORUN_PRODUCT.relayHost}
                </span>
                <span className="font-sans text-[12px] italic text-[var(--text-secondary)]">
                  Great engineering works anywhere you open your phone.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
