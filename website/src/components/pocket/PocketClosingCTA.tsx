"use client";

import Link from "next/link";
import {
  AntigravityBrandIcon,
  ClaudeBrandIcon,
  CodexBrandIcon,
  GeminiBrandIcon,
  GitHubBrandIcon,
  KodoPocketLogoMark,
  OpenCodeBrandIcon,
} from "@/components/icons/BrandMarks";
import { MochiDownload } from "@/components/icons/MochiIcons";
import { KODOPOCKET_PRODUCT } from "@/data/kodopocket";
import {
  TrazoCrayonUnderline,
  TrazoDottedTrail,
  TrazoPaperPlane,
  TrazoSpeechBubble,
  TrazoTape,
} from "@/lib/trazo";

export function PocketClosingCTA() {
  return (
    <section className="relative overflow-hidden border-t border-[var(--subtle-divide)] py-24 sm:py-32">
      <div className="pixel-grid pointer-events-none absolute inset-0 opacity-75" aria-hidden="true" />

      <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
        {/* Trazo Stickers flanking CTA matching KodoRun ClosingCTA */}
        <div className="pointer-events-none relative mx-auto mb-6 flex max-w-lg items-center justify-center">
          <div className="absolute -left-2 -top-6 hidden sm:block" aria-hidden="true">
            <TrazoSpeechBubble size={44} rotate={-12} />
          </div>
          <div className="absolute -right-2 -top-6 hidden sm:block" aria-hidden="true">
            <TrazoTape size={46} rotate={18} />
          </div>

          <div className="inline-flex flex-wrap items-center justify-center gap-2.5">
            {[
              { node: <KodoPocketLogoMark className="h-6 w-6" />, label: "KodoPocket" },
              { node: <CodexBrandIcon className="h-5 w-5 text-[#10A37F]" />, label: "ChatGPT" },
              { node: <GeminiBrandIcon className="h-5 w-5 text-[#4285F4]" />, label: "Gemini" },
              { node: <AntigravityBrandIcon className="h-5 w-5" />, label: "Antigravity" },
              { node: <ClaudeBrandIcon className="h-5 w-5 text-[#D97757]" />, label: "Claude" },
              { node: <GitHubBrandIcon className="h-5 w-5 text-[var(--text-primary)]" />, label: "Copilot" },
              { node: <OpenCodeBrandIcon className="h-5 w-5 text-[#0055FF]" />, label: "OpenCode" },
            ].map((item) => (
              <span
                key={item.label}
                title={item.label}
                className="kr-box-3d flex h-11 w-11 items-center justify-center bg-[var(--panel-bg)]"
              >
                {item.node}
              </span>
            ))}
          </div>
        </div>

        <h2 className="font-display text-[2.25rem] font-bold leading-[1.06] tracking-[-0.04em] text-[var(--text-primary)] sm:text-[3.2rem]">
          Full Ubuntu + AI coding,{" "}
          <span className="relative inline-block tone-2">
            always in your pocket.
            <TrazoCrayonUnderline color="#0055ff" variant="wave" className="mt-0.5" />
          </span>
        </h2>

        <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-[var(--text-secondary)]">
          Signed <code className="font-mono text-sm">{KODOPOCKET_PRODUCT.packageName}</code> v{KODOPOCKET_PRODUCT.version} ({KODOPOCKET_PRODUCT.sizeLabel}, {KODOPOCKET_PRODUCT.arch}). Zero PC setup, zero cloud fees, and full local rootfs ownership.
        </p>

        <div className="relative mt-9 flex flex-wrap items-center justify-center gap-4">
          <div className="pointer-events-none mr-1 hidden sm:block" aria-hidden="true">
            <TrazoDottedTrail size={40} rotate={-6} />
          </div>

          <a
            href={KODOPOCKET_PRODUCT.apkHref}
            download
            className="kr-para kr-para-interactive bg-[#0055ff] px-7 py-4 text-sm font-bold text-white"
          >
            <span className="kr-unskew inline-flex items-center gap-2.5">
              <MochiDownload className="h-4 w-4 text-white" />
              <span>
                Download APK v{KODOPOCKET_PRODUCT.version} ({KODOPOCKET_PRODUCT.sizeLabel})
              </span>
            </span>
          </a>

          <Link
            href="/kodorun"
            className="kr-para kr-para-interactive bg-[var(--panel-bg)] px-6 py-4 text-sm font-bold text-[var(--text-primary)]"
          >
            <span className="kr-unskew">Explore KodoRun Desktop Bridge →</span>
          </Link>

          <div className="pointer-events-none ml-1 hidden sm:block" aria-hidden="true">
            <TrazoPaperPlane size={42} rotate={8} />
          </div>
        </div>
      </div>
    </section>
  );
}
