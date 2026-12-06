"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { WORKFLOW_CHAPTERS } from "@/data/kodorun";
import { KubaiIcon } from "@/lib/kubai";
import {
  TrazoCoralKey,
  TrazoSpeechBubble,
  TrazoKeyboard,
  TrazoCrtMonitor,
  TrazoLoopArrow,
  TrazoCrayonUnderline,
} from "@/lib/trazo";
import {
  ClaudeBrandIcon,
  CodexBrandIcon,
  AntigravityBrandIcon,
} from "@/components/icons/BrandMarks";

function E2EERelayMock() {
  const [step, setStep] = useState<0 | 1 | 2>(2);
  const steps = [
    { label: "1. Pair Code", code: "pairCode: '84K-9M2'", status: "CLI listening on localhost" },
    { label: "2. Key Agreement", code: "ecdh(X25519) -> sharedSecret", status: "Private keys stay on devices" },
    { label: "3. Sealed Relay", code: "aead.seal(msg, nonce, XChaCha20)", status: "Proxy sees 0B plaintext" },
  ] as const;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {steps.map((s, idx) => (
          <button
            key={s.label}
            type="button"
            onClick={() => setStep(idx as 0 | 1 | 2)}
            className={`kr-para kr-para-interactive px-3 py-1 font-mono text-[11px] font-semibold ${
              step === idx
                ? "bg-[var(--accent)] text-white"
                : "bg-[var(--panel-bg)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            <span className="kr-unskew">{s.label}</span>
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-[var(--panel-border)] bg-[var(--page-bg)]/90 p-4 font-mono text-[12px]">
        <div className="flex items-center justify-between text-[var(--text-tertiary)]">
          <span>kodorun-relay · Railway WSS</span>
          <span className="inline-flex items-center gap-1.5 text-[var(--emerald)]">
            <KubaiIcon name="lock" mode="line" size={13} color="var(--emerald)" />
            {steps[step].status}
          </span>
        </div>
        <div className="mt-3 rounded-xl border border-[var(--subtle-divide)] bg-[var(--panel-bg)] p-3 text-[var(--accent)]">
          {steps[step].code}
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2 text-[11px]">
          <div className="rounded-lg border border-[var(--subtle-divide)] bg-[var(--panel-bg)] p-2">
            <div className="text-[var(--text-tertiary)]">Phone App</div>
            <div className="mt-0.5 font-semibold text-[var(--text-primary)]">Plaintext UI</div>
          </div>
          <div className="rounded-lg border border-[var(--subtle-divide)] bg-[var(--panel-bg)] p-2">
            <div className="text-[var(--text-tertiary)]">Bun Proxy</div>
            <div className="mt-0.5 font-semibold text-[var(--amber)]">Ciphertext Only</div>
          </div>
          <div className="rounded-lg border border-[var(--subtle-divide)] bg-[var(--panel-bg)] p-2">
            <div className="text-[var(--text-tertiary)]">Host CLI</div>
            <div className="mt-0.5 font-semibold text-[var(--emerald)]">Native Exec</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function AgentControlMock() {
  const [agent, setAgent] = useState<"claude" | "codex" | "antigravity">("claude");
  const [approved, setApproved] = useState(false);

  const info = {
    claude: {
      name: "Claude Code",
      task: "Refactor WebSocket ticket verification in server/manager",
      diff: "+ verifyTicket(ticket, sessionId)\n- acceptUnsignedParams(rawQuery)",
      icon: ClaudeBrandIcon,
    },
    codex: {
      name: "Codex CLI",
      task: "Generate Cargo unit tests for wezterm dirty-row diffing",
      diff: "+ #[test] fn emits_compact_json_lines()\n- // TODO cover resize boundaries",
      icon: CodexBrandIcon,
    },
    antigravity: {
      name: "Antigravity",
      task: "Build responsive App Router preview and run verification check",
      diff: "+ export function HeroBridgeCanvas()\n- staticPlaceholderBanner()",
      icon: AntigravityBrandIcon,
    },
  }[agent];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {(["claude", "codex", "antigravity"] as const).map((k) => {
          const active = agent === k;
          return (
            <button
              key={k}
              type="button"
              onClick={() => {
                setAgent(k);
                setApproved(false);
              }}
              className={`kr-para kr-para-interactive px-3 py-1 font-mono text-[11px] font-semibold capitalize ${
                active
                  ? "bg-[var(--accent)] text-white"
                  : "bg-[var(--panel-bg)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              <span className="kr-unskew">{k}</span>
            </button>
          );
        })}
      </div>

      <div className="rounded-xl border border-[var(--panel-border)] bg-[var(--page-bg)]/90 p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[13px] font-semibold text-[var(--text-primary)]">
            <info.icon className="h-4 w-4 text-[var(--accent)]" />
            <span>{info.name}</span>
          </div>
          <span className="font-mono text-[11px] text-[var(--text-tertiary)]">host cwd: ~/kodorun</span>
        </div>
        <p className="mt-2 text-[12.5px] text-[var(--text-secondary)]">{info.task}</p>
        <pre className="mt-3 overflow-x-auto rounded-xl border border-[var(--subtle-divide)] bg-[var(--panel-bg)] p-3 font-mono text-[11.5px] leading-relaxed">
          <code className="block text-[var(--emerald)]">{info.diff.split("\n")[0]}</code>
          <code className="block text-[var(--amber)]">{info.diff.split("\n")[1]}</code>
        </pre>
        <div className="mt-3 flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] text-[var(--text-tertiary)]">
            Awaiting decision from phone
          </span>
          <button
            type="button"
            data-kubai-trigger
            onClick={() => setApproved((v) => !v)}
            className={`kr-para kr-para-interactive px-3.5 py-1.5 font-mono text-[11px] font-semibold ${
              approved
                ? "bg-[var(--emerald-soft)] text-[var(--emerald)]"
                : "bg-[var(--accent)] text-white"
            }`}
          >
            <span className="kr-unskew gap-1.5">
              <KubaiIcon name={approved ? "check-check" : "check"} mode="line" size={13} trigger="parent" />
              <span>{approved ? "Applied on Host" : "Approve Diff"}</span>
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

function RustPtyMock() {
  const [cmd, setCmd] = useState<"make test" | "git status" | "kodorun status">("make test");
  const outputs: Record<"make test" | "git status" | "kodorun status", { fps: string; bytes: string; lines: string[] }> = {
    "make test": {
      fps: "24.0 fps",
      bytes: "41 B diff",
      lines: [
        "$ make test",
        "[cli] 28/28 tests passed (v2 e2ee)",
        "[pty] cargo test ok (wezterm cell diff)",
        "[proxy] 16/16 relay ticket checks passed",
      ],
    },
    "git status": {
      fps: "24.0 fps",
      bytes: "29 B diff",
      lines: [
        "$ git status -sb",
        "## main...origin/main",
        " M cli/src/session.ts",
        " M server/pty/src/diff.rs",
      ],
    },
    "kodorun status": {
      fps: "24.0 fps",
      bytes: "34 B diff",
      lines: [
        "$ kodorun status",
        "Relay : wss://imaginative-communication-production-1235543a.up.railway.app (connected)",
        "Crypto: libsodium V2 X25519 active",
        "PTY   : wezterm JSON-line renderer ready",
      ],
    },
  };

  const active = outputs[cmd];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {(["make test", "git status", "kodorun status"] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCmd(item)}
              className={`kr-para kr-para-interactive px-3 py-1 font-mono text-[11px] font-semibold ${
                cmd === item
                  ? "bg-[var(--accent)] text-white"
                  : "bg-[var(--panel-bg)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              <span className="kr-unskew">{item}</span>
            </button>
          ))}
        </div>
        <span className="font-mono text-[10.5px] text-[var(--emerald)]">
          {active.fps} · {active.bytes}
        </span>
      </div>

      <div className="rounded-xl border border-white/10 bg-[#0b0d12] p-4 font-mono text-[12px] leading-relaxed text-[#d7e0eb]">
        {active.lines.map((line, i) => (
          <div
            key={line}
            className={
              i === 0
                ? "text-[#ffb27f]"
                : line.includes("passed") || line.includes("active") || line.includes("ready")
                  ? "text-[#30d158]"
                  : "text-[#cfd8e3]"
            }
          >
            {line}
          </div>
        ))}
        <div className="mt-3 flex flex-wrap gap-1.5 border-t border-white/10 pt-2.5 text-[10px]">
          {["ESC", "CTRL+C", "TAB", "UP", "DOWN"].map((k) => (
            <span key={k} className="rounded-md border border-white/15 bg-white/5 px-2 py-0.5 text-white/75">
              {k}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function ToolingMock() {
  const [tab, setTab] = useState<"editor" | "git" | "ports">("ports");

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {(
          [
            ["editor", "CodeMirror"],
            ["git", "Git Staging"],
            ["ports", "Port Inspector"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`kr-para kr-para-interactive px-3 py-1 font-mono text-[11px] font-semibold ${
              tab === id
                ? "bg-[var(--accent)] text-white"
                : "bg-[var(--panel-bg)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            <span className="kr-unskew">{label}</span>
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-[var(--panel-border)] bg-[var(--page-bg)]/90 p-4 font-mono text-[12px]">
        {tab === "editor" && (
          <div className="space-y-1.5">
            <div className="flex justify-between text-[var(--text-tertiary)]">
              <span>server/proxy/src/relay.ts</span>
              <span>TypeScript</span>
            </div>
            <div className="rounded-xl border border-[var(--subtle-divide)] bg-[var(--panel-bg)] p-3 text-[11.5px] leading-relaxed">
              <div className="text-[var(--accent)]">export function forwardEncryptedFrame(ws, frame) {"{"}</div>
              <div className="pl-4 text-[var(--text-secondary)]">if (!ticketStore.verify(frame.sessionId)) return;</div>
              <div className="pl-4 text-[var(--emerald)]">peer.sendBinary(frame.sealedPayload);</div>
              <div className="text-[var(--accent)]">{"}"}</div>
            </div>
          </div>
        )}
        {tab === "git" && (
          <div className="space-y-2 text-[11.5px]">
            <div className="flex justify-between text-[var(--text-secondary)]">
              <span>branch: main</span>
              <span className="text-[var(--emerald)]">2 staged</span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-[var(--subtle-divide)] bg-[var(--panel-bg)] px-3 py-2">
              <span>cli/src/index.ts</span>
              <span className="text-[var(--emerald)]">+24 -6</span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-[var(--subtle-divide)] bg-[var(--panel-bg)] px-3 py-2">
              <span>server/manager/tickets.ts</span>
              <span className="text-[var(--emerald)]">+18 -3</span>
            </div>
          </div>
        )}
        {tab === "ports" && (
          <div className="space-y-2 text-[11.5px]">
            <div className="flex items-center justify-between rounded-lg border border-[var(--subtle-divide)] bg-[var(--panel-bg)] px-3 py-2">
              <span className="text-[var(--text-primary)]">localhost:3000 &rarr; web preview</span>
              <span className="text-[var(--emerald)]">200 OK · 4ms</span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-[var(--subtle-divide)] bg-[var(--panel-bg)] px-3 py-2">
              <span className="text-[var(--text-primary)]">localhost:8787 &rarr; manager</span>
              <span className="text-[var(--accent)]">WSS ACTIVE</span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-[var(--subtle-divide)] bg-[var(--panel-bg)] px-3 py-2">
              <span className="text-[var(--text-secondary)]">POST /api/pair/verify</span>
              <span className="text-[var(--amber)]">312B encrypted</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const CHAPTER_STICKERS = {
  lightning: TrazoCoralKey,
  keyboard: TrazoSpeechBubble,
  crt: TrazoKeyboard,
  diamond: TrazoCrtMonitor,
} as const;

const CHAPTER_MOCKS = {
  "e2ee-relay": E2EERelayMock,
  "agent-control": AgentControlMock,
  "rust-pty": RustPtyMock,
  "ide-tooling": ToolingMock,
} as const;

export function WorkflowShowcase() {
  const rootRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-workflow-card]").forEach((card) => {
        gsap.from(card, {
          y: 14,
          duration: 0.55,
          ease: "power2.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: card,
            start: "top 95%",
            once: true,
          },
        });
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={rootRef} id="workflow" className="py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.09em] text-[var(--accent)]">
            Workflow Architecture · Interactive Walkthrough
          </p>
          <h2 className="mt-3 font-display text-[2rem] font-semibold leading-[1.08] tracking-[-0.04em] text-[var(--text-primary)] sm:text-[2.75rem]">
            Built so mobile never feels like a compromise.
          </h2>
          <p className="mt-4 text-[15px] leading-[1.68] text-[var(--text-secondary)] sm:text-[16px]">
            Every heavy workload—compilers, AI agent runtimes, Rust PTY buffers, and Git operations—executes locally on your workstation while your phone renders a crisp, touch-first control surface.
          </p>
        </div>

        <div className="mt-14 space-y-12 sm:mt-16 sm:space-y-16">
          {WORKFLOW_CHAPTERS.map((chapter, idx) => {
            const StickerGlyph = CHAPTER_STICKERS[chapter.stickerKey];
            const MockWidget = CHAPTER_MOCKS[chapter.id as keyof typeof CHAPTER_MOCKS];
            const reversed = idx % 2 === 1;

            return (
              <article
                key={chapter.id}
                data-workflow-card
                className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12"
              >
                <div className={reversed ? "lg:order-2 lg:col-span-5" : "lg:col-span-5"}>
                  <div className="inline-flex items-center gap-2 font-mono text-[11.5px] font-semibold text-[var(--text-secondary)]">
                    <span className="text-[var(--accent)]">{chapter.index}</span>
                    <span>/</span>
                    <span className="relative inline-block">
                      {chapter.eyebrow}
                      <TrazoCrayonUnderline
                        variant={reversed ? "swoosh" : "arc"}
                        color="var(--accent)"
                        className="mt-0.5 opacity-80"
                      />
                    </span>
                  </div>

                  <h3 className="mt-3 font-display text-[1.6rem] font-semibold leading-[1.15] tracking-[-0.03em] text-[var(--text-primary)] sm:text-[1.95rem]">
                    {chapter.title}
                  </h3>

                  <p className="mt-3 text-[14.5px] leading-[1.68] text-[var(--text-secondary)]">
                    {chapter.description}
                  </p>

                  <ul className="mt-5 space-y-2.5">
                    {chapter.bullets.map((bullet) => (
                      <li
                        key={bullet}
                        className="flex items-start gap-2.5 text-[13.5px] text-[var(--text-primary)]"
                      >
                        <span className="mt-0.5 shrink-0 text-[var(--emerald)]">
                          <KubaiIcon name="check" mode="line" size={16} />
                        </span>
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className={reversed ? "lg:order-1 lg:col-span-7" : "lg:col-span-7"}>
                  <div className="relative">
                    {idx === 0 && (
                      <span
                        className="absolute -left-6 -top-6 z-20 hidden cursor-pointer sm:inline-block"
                        aria-hidden="true"
                      >
                        <TrazoLoopArrow size={44} rotate={6} />
                      </span>
                    )}
                    <span
                      className="absolute -top-5 right-4 z-20 cursor-pointer"
                      aria-hidden="true"
                    >
                      <StickerGlyph size={44} rotate={reversed ? -8 : 8} />
                    </span>
                    <div className="shot-card-bg relative overflow-hidden rounded-2xl border border-[var(--panel-border)] p-5 shadow-[0_20px_44px_-24px_rgba(15,23,42,0.22)] sm:p-7">
                      <div className="mb-4 flex items-center justify-between gap-3 border-b border-[var(--subtle-divide)] pb-3.5 pr-6">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--panel-border)] bg-[var(--page-bg)] text-[var(--accent)]">
                            <KubaiIcon name={chapter.kubaiIcon} mode="line" variant="line-duo" size={18} />
                          </span>
                          <span className="font-mono text-[12px] font-medium text-[var(--text-primary)]">
                            {chapter.subtitle}
                          </span>
                        </div>
                        <span className="font-mono text-[10.5px] uppercase tracking-[0.06em] text-[var(--text-tertiary)]">
                          Chapter {chapter.index}
                        </span>
                      </div>

                      <MockWidget />
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
