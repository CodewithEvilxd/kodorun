"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { KODORUN_PRODUCT, SUPPORTED_AGENTS } from "@/data/kodorun";
import { KubaiIcon } from "@/lib/kubai";
import {
  TrazoHeadphones,
  TrazoCurlyArrow,
  TrazoCrayonUnderline,
} from "@/lib/trazo";
import {
  ClaudeBrandIcon,
  CodexBrandIcon,
  OpenCodeBrandIcon,
  CursorBrandIcon,
  GeminiBrandIcon,
  AntigravityBrandIcon,
} from "@/components/icons/BrandMarks";

const AGENT_GLYPHS = {
  claude: ClaudeBrandIcon,
  codex: CodexBrandIcon,
  opencode: OpenCodeBrandIcon,
  cursor: CursorBrandIcon,
  gemini: GeminiBrandIcon,
  antigravity: AntigravityBrandIcon,
} as const;

export function ProviderStrip() {
  const wrapRef = useRef<HTMLElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [pinned, setPinned] = useState(false);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.from("[data-provider-card]", {
        y: 10,
        duration: 0.45,
        stagger: 0.04,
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

  useEffect(() => {
    if (pinned) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SUPPORTED_AGENTS.length);
    }, 2400);
    return () => window.clearInterval(timer);
  }, [pinned]);

  const activeAgent = SUPPORTED_AGENTS[activeIndex];
  const ActiveGlyph = AGENT_GLYPHS[activeAgent.id];

  return (
    <section
      id="providers"
      ref={wrapRef}
      aria-label="Supported Coding Agents"
      className="bg-[var(--page-bg)] pb-12 pt-8 sm:pb-14 sm:pt-10"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.09em] text-[var(--text-tertiary)]">
              Provider Portability · Bring Your Own Local Agent
            </p>
            <h2 className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-2 font-display text-lg font-semibold tracking-[-0.025em] text-[var(--text-primary)] sm:text-xl">
              <span>Switch cleanly across</span>
              <span
                className="relative inline-flex items-center gap-1.5 px-1 font-display text-[17px] font-semibold text-[var(--accent)] transition-all duration-300"
                data-kinetic-agent={activeAgent.id}
              >
                <ActiveGlyph className="h-4 w-4" />
                <span>{activeAgent.name}</span>
                <TrazoCrayonUnderline
                  variant="wave"
                  color="var(--accent)"
                  className="absolute -bottom-1.5 left-0 right-0"
                />
              </span>
              <span>without changing interfaces.</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-4 font-mono text-[11px] text-[var(--text-secondary)]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--emerald)]" aria-hidden="true" />
              <span>E2EE Tunnel · {KODORUN_PRODUCT.relayHost}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-[var(--text-tertiary)]">
              <KubaiIcon name="terminal" mode="line" size={12} color="var(--accent)" />
              <span>Executed in cli/</span>
            </span>
          </div>
        </div>

        <div className="relative grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
          <span
            className="hidden cursor-pointer xl:inline-block absolute -left-11 top-1/2 -translate-y-1/2 z-20"
            aria-hidden="true"
          >
            <TrazoCurlyArrow size={44} rotate={6} />
          </span>
          <span
            className="hidden cursor-pointer sm:inline-block absolute -top-7 -right-3 z-20"
            aria-hidden="true"
          >
            <TrazoHeadphones size={36} rotate={12} />
          </span>
          {SUPPORTED_AGENTS.map((agent, idx) => {
            const Glyph = AGENT_GLYPHS[agent.id];
            const isActive = idx === activeIndex;
            return (
              <button
                key={agent.id}
                type="button"
                data-provider-card
                onClick={() => {
                  setActiveIndex(idx);
                  setPinned(true);
                }}
                aria-pressed={isActive}
                className={`group flex flex-col justify-between rounded-2xl border p-3.5 text-left transition-all duration-200 ${
                  isActive
                    ? "border-[var(--accent)] bg-[var(--panel-bg)] shadow-[0_12px_26px_-14px_rgba(0,85,255,0.4)]"
                    : "border-[var(--panel-border)] bg-[var(--panel-bg)]/80 hover:-translate-y-0.5 hover:border-[var(--accent-border)]"
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-lg border-[1.5px] transition-transform duration-200 group-hover:scale-105 ${
                      isActive
                        ? "border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]"
                        : "border-[var(--panel-border)] bg-[var(--page-bg)] text-[var(--text-primary)]"
                    }`}
                  >
                    <Glyph className="h-4 w-4" />
                  </span>
                  <span className="font-mono text-[10px] text-[var(--text-tertiary)]">
                    {agent.badge}
                  </span>
                </div>
                <div className="mt-3">
                  <p className="text-[13.5px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
                    {agent.name}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">{agent.status}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
