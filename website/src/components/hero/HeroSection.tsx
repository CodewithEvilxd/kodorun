"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { HeroBridgeCanvas } from "./HeroBridgeCanvas";
import { KubaiIcon } from "@/lib/kubai";
import { MochiDownload, MochiRocket } from "@/components/icons/MochiIcons";
import {
  TrazoCurlyArrow,
  TrazoCrayonUnderline,
} from "@/lib/trazo";
import { ANDROID_APK, KODORUN_PRODUCT } from "@/data/kodorun";

export function HeroSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-hero-stagger]", {
        y: 8,
        duration: 0.28,
        stagger: 0.03,
        ease: "power2.out",
        clearProps: "transform",
      });
    }, root);

    return () => ctx.revert();
  }, []);

  const copyCommand = async () => {
    try {
      await navigator.clipboard.writeText(KODORUN_PRODUCT.cliCommand);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden pb-12 pt-20 sm:pb-16 sm:pt-[84px] lg:flex lg:min-h-[min(calc(100svh-1rem),760px)] lg:flex-col lg:justify-center lg:pb-10"
    >
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left editorial column */}
          <div className="lg:col-span-6">
            <div
              data-hero-stagger
              className="inline-flex flex-wrap items-center gap-2 font-mono text-[11.5px] font-semibold text-[#0f172a] dark:text-[#e2e8f0] [text-shadow:0_1px_10px_rgba(255,255,255,0.65)] dark:[text-shadow:0_2px_14px_rgba(4,9,20,0.88)]"
            >
              <KubaiIcon name="shield-check" mode="line" variant="line-duo" size={16} color="var(--emerald)" />
              <span className="relative inline-block">
                V2 End-to-End Encrypted
                <TrazoCrayonUnderline
                  variant="swoosh"
                  color="var(--accent)"
                  className="mt-0.5 opacity-90"
                />
              </span>
              <span className="text-slate-500 dark:text-slate-400">·</span>
              <span className="text-slate-700 dark:text-slate-300">MIT Open Source</span>
            </div>

            <div data-hero-stagger className="relative mt-5">
              <h1 className="font-display text-[2.55rem] font-bold leading-[1.06] tracking-[-0.032em] text-[#090d16] [text-shadow:0_1px_12px_rgba(255,255,255,0.65)] dark:text-white dark:[text-shadow:0_4px_24px_rgba(4,9,20,0.92)] sm:text-[3.5rem] lg:text-[3.8rem]">
                Code on your phone.
                <br />
                <span className="text-[#0b3582] dark:text-[#7fb3ff]">Run on your machine.</span>
              </h1>
            </div>

            <p
              data-hero-stagger
              className="mt-5 max-w-xl text-[15.5px] font-normal leading-[1.68] text-[#1e293b] [text-shadow:0_1px_10px_rgba(255,255,255,0.72)] dark:text-[#d5e0f0] dark:[text-shadow:0_2px_16px_rgba(4,9,20,0.9)] sm:text-[17px]"
            >
              An AI-powered mobile IDE and local-first remote workstation. Drive{" "}
              <strong className="font-semibold text-[#090d16] dark:text-white">Claude Code</strong>,{" "}
              <strong className="font-semibold text-[#090d16] dark:text-white">Codex</strong>,{" "}
              <strong className="font-semibold text-[#090d16] dark:text-white">Cursor</strong>,{" "}
              <strong className="font-semibold text-[#090d16] dark:text-white">Gemini</strong>, and{" "}
              <strong className="font-semibold text-[#090d16] dark:text-white">Antigravity</strong> over
              XChaCha20 V2 E2EE with a 24fps Rust PTY and built-in Git, diffs, and port inspector.
            </p>

            {/* Primary CLI Copy & Action Cluster + Interactive Trazo Arrows */}
            <div data-hero-stagger className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={copyCommand}
                data-kubai-trigger
                className="kr-para kr-para-interactive group justify-between bg-[var(--panel-bg)] py-2 pl-4 pr-3 font-mono text-[13px] font-semibold text-[var(--text-primary)]"
              >
                <span className="kr-unskew w-full justify-between gap-3">
                  <span className="flex items-center gap-2">
                    <span className="text-[var(--accent)]">$</span>
                    <span>{KODORUN_PRODUCT.cliCommand}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-[5px] bg-[var(--page-bg)] px-2 py-0.5 text-[11px] font-semibold text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]">
                    <KubaiIcon
                      name={copied ? "check" : "copy"}
                      mode="line"
                      size={14}
                      color={copied ? "var(--emerald)" : undefined}
                      trigger="parent"
                    />
                    <span>{copied ? "Copied" : "Copy"}</span>
                  </span>
                </span>
              </button>

              <Link
                href="/install"
                data-kubai-trigger
                className="kr-para kr-para-interactive justify-center bg-[var(--accent)] px-5 py-2.5 text-[13.5px] font-semibold text-white hover:brightness-110"
              >
                <span className="kr-unskew gap-2">
                  <MochiRocket size={18} primaryColor="#ffffff" />
                  <span>Start Pairing</span>
                  <KubaiIcon name="arrow-right" mode="line" size={15} trigger="parent" />
                </span>
              </Link>

              <Link
                href="/install#apk-download"
                data-kubai-trigger
                className="kr-para kr-para-interactive justify-center bg-[var(--panel-bg)] px-4 py-2.5 text-[13px] font-semibold text-[var(--text-primary)]"
              >
                <span className="kr-unskew gap-2">
                  <MochiDownload size={16} />
                  <span>Android APK v{ANDROID_APK.version}</span>
                </span>
              </Link>

              <span
                className="hidden cursor-pointer items-center -translate-y-1 xl:inline-flex"
                title="Try the live 3D bridge"
                aria-hidden="true"
              >
                <TrazoCurlyArrow size={46} rotate={-14} />
              </span>
            </div>

            {/* Unboxed Clean Capability Specs */}
            <div
              data-hero-stagger
              className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[11.5px] font-medium text-[#0f172a] [text-shadow:0_1px_10px_rgba(255,255,255,0.6)] dark:text-[#e2e8f0] dark:[text-shadow:0_2px_12px_rgba(4,9,20,0.88)]"
            >
              <span className="inline-flex items-center gap-1.5">
                <KubaiIcon name="lock-keyhole" mode="line" size={13} color="var(--emerald)" />
                <span>XChaCha20 E2EE</span>
              </span>
              <span className="text-[var(--text-tertiary)]">/</span>
              <span className="inline-flex items-center gap-1.5">
                <KubaiIcon name="terminal" mode="line" size={13} color="var(--accent)" />
                <span>24fps Rust PTY</span>
              </span>
              <span className="text-[var(--text-tertiary)]">/</span>
              <span className="inline-flex items-center gap-1.5">
                <KubaiIcon name="globe" mode="line" size={13} color="var(--amber)" />
                <span>22 Locales</span>
              </span>
              <span className="text-[var(--text-tertiary)]">/</span>
              <span>No SSH config</span>
            </div>
          </div>

          {/* Right Pure-SVG Orthographic Studio Hardware Rig (renders at 0ms without stagger wait) */}
          <div className="relative lg:col-span-6">
            <HeroBridgeCanvas />
          </div>
        </div>
      </div>
    </section>
  );
}
