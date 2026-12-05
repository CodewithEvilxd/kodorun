"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { LANGUAGES_SAMPLE } from "@/data/kodorun";
import { KodoRunLogoMark } from "@/components/icons/BrandMarks";
import { KubaiIcon } from "@/lib/kubai";
import {
  MochiPlug,
  MochiLockPixel,
  MochiCode,
  MochiWifi,
  MochiBatteryPixel,
  MochiGithub,
} from "@/components/icons/MochiIcons";
import {
  TrazoMouse,
  TrazoFloppyDisk,
  TrazoFlowerCat,
  TrazoMintGem,
  TrazoCoralKey,
  TrazoXpBadge,
  TrazoTape,
  TrazoLightningBolt,
  TrazoCrayonUnderline,
} from "@/lib/trazo";

export function BentoShowcase() {
  const gridRef = useRef<HTMLElement | null>(null);
  const [langIndex, setLangIndex] = useState(0);

  useEffect(() => {
    const el = gridRef.current;
    if (!el) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.from("[data-bento-card]", {
        y: 12,
        duration: 0.45,
        stagger: 0.05,
        ease: "power2.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: el,
          start: "top 95%",
          once: true,
        },
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={gridRef} id="features" className="py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="relative max-w-2xl">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.09em] text-[var(--accent)]">
            Everything Under The Hood
          </p>
          <h2 className="mt-3 font-display text-[2rem] font-semibold leading-[1.08] tracking-[-0.04em] text-[var(--text-primary)] sm:text-[2.65rem]">
            Small footprint.{" "}
            <span className="relative inline-block">
              Serious workstation depth.
              <TrazoCrayonUnderline variant="swoosh" color="var(--accent)" className="mt-0.5 opacity-80" />
            </span>
          </h2>
        </div>

        {/* Clean 4-column bento matrix adapted with Mochi + Kubai + Trazo */}
        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {/* Featured col-span-2 card (warm highlight nod + Fox Mascot) */}
          <div
            data-bento-card
            className="relative flex flex-col justify-between rounded-2xl border border-[var(--panel-border)] bg-[var(--amber-soft)] p-6 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.18)] transition-transform duration-200 hover:-translate-y-0.5 sm:col-span-2"
          >
            <span
              className="absolute -top-3.5 right-3 z-20 cursor-pointer sm:-right-2"
              aria-hidden="true"
            >
              <TrazoFloppyDisk size={38} rotate={10} />
            </span>
            <div className="flex items-start justify-between gap-4 pr-6">
              <div className="flex items-center gap-3.5">
                <KodoRunLogoMark className="h-12 w-12 shrink-0" />
                <div>
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--amber)]">
                    Local-First Ergonomics
                  </span>
                  <h3 className="font-display text-xl font-semibold tracking-[-0.025em] text-[var(--text-primary)]">
                    No cloud VMs. Zero cold starts.
                  </h3>
                </div>
              </div>
            </div>

            <p className="mt-4 max-w-lg text-[14.5px] leading-relaxed text-[var(--text-secondary)]">
              Unlike remote cloud sandboxes that throttle builds or reset caches, KodoRun runs directly against your existing workstation SSD, local Docker services, SSH keys, and git config.
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--panel-border)] pt-4">
              <div className="flex flex-wrap gap-1.5">
                {LANGUAGES_SAMPLE.slice(0, 6).map((lang, idx) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setLangIndex(idx)}
                    className={`kr-para kr-para-interactive px-2.5 py-0.5 font-mono text-[10.5px] font-semibold ${
                      langIndex === idx
                        ? "bg-[var(--text-primary)] text-[var(--page-bg)]"
                        : "bg-[var(--panel-bg)] text-[var(--text-secondary)]"
                    }`}
                  >
                    <span className="kr-unskew">{lang}</span>
                  </button>
                ))}
                <span className="px-2 py-1 font-mono text-[10.5px] text-[var(--text-tertiary)]">
                  +16 more locales
                </span>
              </div>
            </div>
          </div>

          {/* Card 3: HTTP & Port Inspector */}
          <div
            data-bento-card
            data-kubai-trigger
            className="relative flex flex-col justify-between rounded-2xl border border-[var(--panel-border)] bg-[var(--panel-bg)] p-6 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.16)] transition-transform duration-200 hover:-translate-y-0.5"
          >
            <span
              className="absolute -top-3 right-3 z-20 cursor-pointer sm:-right-2"
              aria-hidden="true"
            >
              <TrazoMintGem size={32} rotate={12} />
            </span>
            <div className="flex items-center justify-between pr-5">
              <MochiPlug size={28} />
              <KubaiIcon name="globe" mode="line" size={18} trigger="parent" color="var(--accent)" />
            </div>
            <div className="mt-6">
              <h3 className="font-display text-[17px] font-semibold tracking-[-0.02em]">
                Ports &amp; HTTP Inspector
              </h3>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
                Tunnel localhost dev servers to your phone and inspect live request headers, payloads, and status timings.
              </p>
            </div>
          </div>

          {/* Card 4: Client Cryptography */}
          <div
            data-bento-card
            data-kubai-trigger
            className="relative flex flex-col justify-between rounded-2xl border border-[var(--panel-border)] bg-[var(--panel-bg)] p-6 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.16)] transition-transform duration-200 hover:-translate-y-0.5"
          >
            <span
              className="absolute -top-3 right-3 z-20 cursor-pointer sm:-right-2"
              aria-hidden="true"
            >
              <TrazoCoralKey size={32} rotate={-12} />
            </span>
            <div className="flex items-center justify-between pr-5">
              <MochiLockPixel size={28} primaryColor="#30d158" />
              <KubaiIcon name="shield-check" mode="line" size={18} trigger="parent" color="var(--emerald)" />
            </div>
            <div className="mt-6">
              <h3 className="font-display text-[17px] font-semibold tracking-[-0.02em]">
                XChaCha20 V2 Cryptography
              </h3>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
                Ephemeral session keypairs with libsodium keep relay proxies strictly zero-knowledge by design.
              </p>
            </div>
          </div>

          {/* Card 5: CodeMirror Editor */}
          <div
            data-bento-card
            data-kubai-trigger
            className="relative flex flex-col justify-between rounded-2xl border border-[var(--panel-border)] bg-[var(--panel-bg)] p-6 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.16)] transition-transform duration-200 hover:-translate-y-0.5"
          >
            <span
              className="absolute -top-3 right-3 z-20 cursor-pointer sm:-right-2"
              aria-hidden="true"
            >
              <TrazoMouse size={34} rotate={-10} />
            </span>
            <div className="flex items-center justify-between pr-6">
              <MochiCode size={28} />
              <KubaiIcon name="folder-code" mode="line" size={18} trigger="parent" color="var(--accent)" />
            </div>
            <div className="mt-6">
              <h3 className="font-display text-[17px] font-semibold tracking-[-0.02em]">
                Mobile CodeMirror Editor
              </h3>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
                Multi-tab file explorer, ripgrep workspace search, syntax highlighting, and quick edits straight from mobile.
              </p>
            </div>
          </div>

          {/* Card 6: Process Manager & Telemetry */}
          <div
            data-bento-card
            data-kubai-trigger
            className="relative flex flex-col justify-between rounded-2xl border border-[var(--panel-border)] bg-[var(--panel-bg)] p-6 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.16)] transition-transform duration-200 hover:-translate-y-0.5"
          >
            <span
              className="absolute -top-3 right-3 z-20 cursor-pointer sm:-right-2"
              aria-hidden="true"
            >
              <TrazoXpBadge size={32} rotate={8} />
            </span>
            <div className="flex items-center justify-between pr-5">
              <MochiBatteryPixel size={28} />
              <KubaiIcon name="activity" mode="duotone" size={20} trigger="parent" color="var(--amber)" />
            </div>
            <div className="mt-6">
              <h3 className="font-display text-[17px] font-semibold tracking-[-0.02em]">
                Process &amp; CPU Telemetry
              </h3>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
                Monitor live host CPU, RAM, active child processes, and terminate runaway dev servers remotely.
              </p>
            </div>
          </div>

          {/* Card 7: Resilient WebSocket Bridge */}
          <div
            data-bento-card
            data-kubai-trigger
            className="relative flex flex-col justify-between rounded-2xl border border-[var(--panel-border)] bg-[var(--panel-bg)] p-6 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.16)] transition-transform duration-200 hover:-translate-y-0.5"
          >
            <span
              className="absolute -top-4 right-3 z-20 cursor-pointer sm:-right-2"
              aria-hidden="true"
            >
              <TrazoLightningBolt size={36} rotate={10} />
            </span>
            <div className="flex items-center justify-between pr-5">
              <MochiWifi size={28} />
              <KubaiIcon name="zap" mode="duotone" size={20} trigger="parent" color="var(--accent)" />
            </div>
            <div className="mt-6">
              <h3 className="font-display text-[17px] font-semibold tracking-[-0.02em]">
                Resilient Reconnect
              </h3>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
                Switch seamlessly from office Wi-Fi to LTE without killing long-running builds or dropping PTY history.
              </p>
            </div>
          </div>

          {/* Card 8: MIT Open Source */}
          <div
            data-bento-card
            data-kubai-trigger
            className="relative flex flex-col justify-between rounded-2xl border border-dashed border-[var(--panel-border)] bg-[var(--panel-bg)]/80 p-6 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.14)] transition-transform duration-200 hover:-translate-y-0.5"
          >
            <span
              className="absolute -top-4 left-3 z-20 cursor-pointer sm:-left-2"
              aria-hidden="true"
            >
              <TrazoTape size={40} rotate={-20} />
            </span>
            <span
              className="absolute -bottom-3.5 right-3 z-20 cursor-pointer sm:-right-2"
              aria-hidden="true"
            >
              <TrazoFlowerCat size={38} rotate={8} />
            </span>
            <div className="flex items-center justify-between">
              <MochiGithub size={28} />
              <KubaiIcon name="git-branch" mode="line" size={18} trigger="parent" color="var(--text-tertiary)" />
            </div>
            <div className="mt-6">
              <h3 className="font-display text-[17px] font-semibold tracking-[-0.02em]">
                100% Open Source
              </h3>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
                Inspect every line across app/, cli/, and server/ under the MIT license—self-host on Bun in minutes.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
