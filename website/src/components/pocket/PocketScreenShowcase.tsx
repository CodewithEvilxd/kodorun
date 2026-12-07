"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { KODOPOCKET_SHOTS } from "@/data/kodopocket";
import { KubaiIcon } from "@/lib/kubai";
import {
  TrazoCornerBrackets,
  TrazoCrayonUnderline,
  TrazoCrtMonitor,
  TrazoTape,
} from "@/lib/trazo";

export function PocketScreenShowcase() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);

  const activeShot = KODOPOCKET_SHOTS[activeIdx] ?? KODOPOCKET_SHOTS[0]!;
  const pairedShotIdx = activeShot.pairId
    ? KODOPOCKET_SHOTS.findIndex((s) => s.id === activeShot.pairId)
    : -1;

  const stepShot = (delta: number) => {
    setActiveIdx((i) => (i + delta + KODOPOCKET_SHOTS.length) % KODOPOCKET_SHOTS.length);
  };

  return (
    <section id="screens" className="scroll-mt-24 relative py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="kr-para bg-[var(--accent-soft)] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--accent)]">
              <span className="kr-unskew">8 Studio-Retouched Android Screens</span>
            </span>
            <h2 className="mt-4 font-display text-[2.1rem] font-bold leading-[1.08] tracking-[-0.04em] text-[var(--text-primary)] sm:text-[2.75rem]">
              Every screen inside{" "}
              <span className="relative inline-block tone-2">
                KodoPocket v1.1.0.
                <TrazoCrayonUnderline color="#0055ff" variant="wave" className="mt-0.5" />
              </span>
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
            Inspect all 8 Obsidian Dark &amp; Paper Light screens crafted with Jetpack Compose + iOS 26 Glisse tokens — flip dark/light pairs or click any tile to inspect Kotlin modules.
          </p>
        </div>

        {/* Interactive Device Stage Card */}
        <div className="kr-box-3d relative mt-10 bg-[var(--panel-bg)] p-2">
          <div className="pointer-events-none absolute -left-3 -top-3 z-20 hidden sm:block" aria-hidden="true">
            <TrazoTape size={52} rotate={-26} />
          </div>
          <div className="pointer-events-none absolute -right-4 -top-6 z-20 hidden sm:block" aria-hidden="true">
            <TrazoCrtMonitor size={46} rotate={10} />
          </div>

          <div className="drafting-grid relative overflow-hidden rounded-[12px] border border-[var(--panel-border)] p-5 sm:p-8">
            <div className="pointer-events-none absolute right-4 bottom-4 opacity-45" aria-hidden="true">
              <TrazoCornerBrackets size={26} />
            </div>

            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              {/* Left: Titanium Hardware Bezel with Zoom + Prev/Next */}
              <div className="flex flex-col items-center lg:col-span-5">
                <div className="relative w-full max-w-[272px] rounded-[2.45rem] border-[4.5px] border-slate-700/90 bg-[#07090f] p-2.5 shadow-[0_28px_64px_-18px_rgba(0,0,0,0.78)]">
                  <button
                    type="button"
                    onClick={() => setZoomOpen(true)}
                    className="group relative block w-full overflow-hidden rounded-[1.85rem] border border-white/10 bg-black focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                    title="Click to inspect full resolution screen"
                  >
                    <Image
                      src={activeShot.src}
                      alt={activeShot.title}
                      width={540}
                      height={1206}
                      priority
                      loading="eager"
                      className="h-auto w-full object-cover transition-transform duration-300 group-hover:scale-[1.015]"
                    />
                    <span className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-black/75 px-2.5 py-1 font-mono text-[10px] font-bold text-white opacity-0 backdrop-blur-md transition-opacity group-hover:opacity-100">
                      Zoom 2×
                    </span>
                  </button>
                </div>

                {/* Prev / Counter / Next + Dark<->Light Pair Button */}
                <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => stepShot(-1)}
                    className="kr-para kr-para-interactive bg-[var(--panel-bg)] px-3 py-1.5 font-mono text-xs font-bold text-[var(--text-primary)]"
                    aria-label="Previous screen"
                  >
                    <span className="kr-unskew">← Prev</span>
                  </button>

                  <span className="font-mono text-xs font-bold text-[var(--text-secondary)]">
                    {activeIdx + 1} / {KODOPOCKET_SHOTS.length}
                  </span>

                  <button
                    type="button"
                    onClick={() => stepShot(1)}
                    className="kr-para kr-para-interactive bg-[var(--panel-bg)] px-3 py-1.5 font-mono text-xs font-bold text-[var(--text-primary)]"
                    aria-label="Next screen"
                  >
                    <span className="kr-unskew">Next →</span>
                  </button>

                  {pairedShotIdx !== -1 && (
                    <button
                      type="button"
                      onClick={() => setActiveIdx(pairedShotIdx)}
                      className="kr-para kr-para-interactive bg-[#0055ff] px-3 py-1.5 font-mono text-xs font-bold text-white"
                    >
                      <span className="kr-unskew">
                        {activeShot.id.endsWith("-dark") ? "Switch to Paper Light" : "Switch to Obsidian Dark"}
                      </span>
                    </button>
                  )}
                </div>
              </div>

              {/* Right: Architecture Annotations + Un-Truncated 8-Screen Selector Deck */}
              <div className="space-y-6 lg:col-span-7">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="kr-para bg-[var(--accent-soft)] px-3 py-1 font-mono text-[11px] font-bold text-[var(--accent)]">
                      <span className="kr-unskew">{activeShot.badge}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setZoomOpen(true)}
                      className="font-mono text-[11px] font-semibold text-[var(--text-secondary)] underline decoration-[var(--accent)]/50 underline-offset-4 hover:text-[var(--accent)]"
                    >
                      Open Hi-Res Preview
                    </button>
                  </div>
                  <h3 className="mt-3 font-display text-2xl font-bold text-[var(--text-primary)] sm:text-[1.75rem]">
                    {activeShot.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {activeShot.caption}
                  </p>
                </div>

                {/* UI-to-Code Callout Annotations */}
                {activeShot.annotations && activeShot.annotations.length > 0 && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {activeShot.annotations.map((note) => (
                      <div
                        key={note.label}
                        className="rounded-xl border border-[var(--panel-border)] bg-[var(--panel-bg)]/95 p-3.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display text-xs font-bold text-[var(--text-primary)]">
                            {note.label}
                          </span>
                          <code className="rounded bg-[var(--accent-soft)] px-1.5 py-0.5 font-mono text-[9.5px] font-bold text-[var(--accent)]">
                            {note.sourceRef}
                          </code>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                          {note.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {/* 8-Tile Clean Thumbnail Deck (Short non-truncating titles + live visual preview) */}
                <div>
                  <div className="mb-2.5 flex items-center justify-between font-mono text-[10.5px] uppercase tracking-[0.09em] text-[var(--text-tertiary)]">
                    <span>Browse All {KODOPOCKET_SHOTS.length} Edited Captures</span>
                    <span className="text-[var(--emerald)]">1080×2412 Studio Clean</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {KODOPOCKET_SHOTS.map((shot, idx) => {
                      const sel = idx === activeIdx;
                      return (
                        <button
                          key={shot.id}
                          type="button"
                          onClick={() => setActiveIdx(idx)}
                          className={`group flex items-center gap-2.5 rounded-xl border p-2 text-left transition-all ${
                            sel
                              ? "border-[#0055ff] bg-[#0055ff]/12 ring-2 ring-[#0055ff]/25"
                              : "border-[var(--panel-border)] bg-[var(--panel-bg)]/90 hover:border-[var(--accent-border)]"
                          }`}
                        >
                          <div className="h-12 w-6 shrink-0 overflow-hidden rounded-md border border-white/10 bg-black">
                            <Image
                              src={shot.src}
                              alt=""
                              width={54}
                              height={120}
                              className="h-full w-full object-cover object-top"
                            />
                          </div>
                          <div className="min-w-0">
                            <div
                              className={`font-mono text-[10px] font-bold leading-tight ${
                                sel ? "text-[#0055ff] dark:text-[#60a5fa]" : "text-[var(--text-primary)]"
                              }`}
                            >
                              {shot.shortLabel}
                            </div>
                            <div className="mt-0.5 font-mono text-[9px] text-[var(--text-tertiary)]">
                              #{String(idx + 1).padStart(2, "0")}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Lightbox Fullscreen Preview Modal rendered via Portal above sticky Navbar */}
      {zoomOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/84 p-4 backdrop-blur-md"
            onClick={() => setZoomOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-label={activeShot.title}
          >
            <div
              className="relative flex max-h-[92vh] w-full max-w-md flex-col items-center gap-3 rounded-3xl border border-white/15 bg-[#0b0e16] p-4 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex w-full items-center justify-between px-1">
                <div>
                  <div className="font-mono text-[10px] font-bold text-[#60a5fa]">{activeShot.badge}</div>
                  <div className="font-display text-sm font-bold text-white">{activeShot.title}</div>
                </div>
                <button
                  type="button"
                  onClick={() => setZoomOpen(false)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white hover:bg-white/20"
                  aria-label="Close preview"
                >
                  <KubaiIcon name="x" mode="line" size={14} color="#ffffff" />
                </button>
              </div>
              <div className="max-h-[78vh] overflow-y-auto rounded-2xl border border-white/10 bg-black">
                <Image
                  src={activeShot.src}
                  alt={activeShot.title}
                  width={1080}
                  height={2412}
                  className="h-auto w-full object-contain"
                />
              </div>
            </div>
          </div>,
          document.body,
        )}
    </section>
  );
}
