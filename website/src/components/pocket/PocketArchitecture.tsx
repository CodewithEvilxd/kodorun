"use client";

import { useId, useState } from "react";
import { KubaiIcon } from "@/lib/kubai";
import {
  TrazoCornerBrackets,
  TrazoCrayonUnderline,
  TrazoLoopArrow,
  TrazoTape,
} from "@/lib/trazo";

interface ArchLayer {
  id: string;
  step: string;
  badge: string;
  title: string;
  file: string;
  protocol: string;
  summary: string;
  x: number;
  y: number;
  w: number;
  h: number;
  zone: "android" | "ipc" | "linux";
  details: { label: string; value: string }[];
  codeSnippet: string;
}

const POCKET_LAYERS: ArchLayer[] = [
  {
    id: "compose",
    step: "01",
    badge: "UI / GLISSE",
    title: "Jetpack Compose + Glisse",
    file: "ui/theme/GlisseGlass.kt · Root.kt",
    protocol: "Kotlin 21 · Material3 + iOS 26 Tokens",
    summary:
      "Native Android Compose UI built with iOS 26 Glisse Liquid Glass surfaces: 78% frosted panels, directional rim hairline brushes, spring Pill tabs, and 5 adaptive icon/surface themes (Obsidian, Paper, Cobalt, Emerald, Terminal).",
    x: 24,
    y: 72,
    w: 168,
    h: 98,
    zone: "android",
    details: [
      { label: "Dark / Light Glass", value: "0xFF22232A / 0xFFFFFFFF @ 78%" },
      { label: "Min / Target SDK", value: "API 26 / API 28 (execve)" },
      { label: "Themes", value: "5 themes + 5 launcher icons" },
      { label: "Multi-Target", value: "Local proot or Remote LAN/URL" },
    ],
    codeSnippet: `Glisse.Dark = GlisseTokens(
  glass = Color(0xFF22232A).copy(alpha = 0.78f),
  rimTop = Color.White.copy(alpha = 0.28f),
  iosGreen = Color(0xFF30D158), iosBlue = Color(0xFF0A84FF)
)`,
  },
  {
    id: "sse",
    step: "02",
    badge: "SSE + REST",
    title: "OpenCodeApi + EventHub",
    file: "api/OpenCodeApi.kt · EventHub.kt",
    protocol: "OkHttp 64-req Pool + /global/event SSE",
    summary:
      "Maintains a single resilient Server-Sent Events stream to /global/event across all workspaces and sessions (10s heartbeat, 20s ping, 500ms-8s backoff) paired with Basic-Auth REST calls.",
    x: 222,
    y: 72,
    w: 168,
    h: 98,
    zone: "ipc",
    details: [
      { label: "Local Endpoint", value: "http://127.0.0.1:4096" },
      { label: "Stream Path", value: "GET /global/event (text/event-stream)" },
      { label: "Keepalive", value: "10s heartbeat · 20s OkHttp ping" },
      { label: "Auth Header", value: "Basic opencode:<serverPassword>" },
    ],
    codeSnippet: `api.request("/global/event")
  .header("Accept", "text/event-stream")
// Reconnects on active target change (local proot vs remote)`,
  },
  {
    id: "bridge",
    step: "03",
    badge: "MCP :4097",
    title: "PhoneBridge & Vault",
    file: "data/PhoneBridge.kt · Vault.kt",
    protocol: "127.0.0.1:4097 · SecureRandom Bearer",
    summary:
      "Runs a token-locked local TCP ServerSocket exposing Android device capabilities (/mcp for notifications, alarm, clipboard, GPS, camera), live HTML/web app /preview serving, ToolCallFix proxy (/llm), and persistent Vault backups.",
    x: 420,
    y: 72,
    w: 168,
    h: 98,
    zone: "ipc",
    details: [
      { label: "Phone MCP", value: "POST http://127.0.0.1:4097/mcp" },
      { label: "Token Auth", value: "Bearer <18B CSPRNG hex token>" },
      { label: "LLM Fixer", value: "/llm/<token>/<provider>/..." },
      { label: "Web Preview", value: "/preview/<token>/<guestPath>" },
    ],
    codeSnippet: `opencode.jsonc -> mcp.phone = {
  type: "remote",
  url: "http://127.0.0.1:4097/mcp",
  headers: { Authorization: "Bearer <token>" }
}`,
  },
  {
    id: "service",
    step: "04",
    badge: "SUPERVISOR",
    title: "ServerService + Watchdog",
    file: "runtime/ServerService.kt · RuntimeController.kt",
    protocol: "START_STICKY + PARTIAL_WAKE_LOCK",
    summary:
      "Foreground Android service preventing OS termination during builds, acquiring optional PARTIAL_WAKE_LOCK (kodopocket:server) and supervising `opencode serve` with 15s health checks and automatic crash backoff recovery.",
    x: 618,
    y: 72,
    w: 168,
    h: 98,
    zone: "linux",
    details: [
      { label: "Service Mode", value: "Foreground START_STICKY" },
      { label: "Wake Lock", value: "kodopocket:server (PARTIAL)" },
      { label: "Watchdog", value: "15s health poll (3 strikes restart)" },
      { label: "Crash Backoff", value: "1.5s -> 30s capped auto-retry" },
    ],
    codeSnippet: `ProcessBuilder(proot.build(
  listOf("/usr/local/bin/opencode", "serve",
    "--hostname", "127.0.0.1", "--port", "4096"),
  cwd = "/root/work"
))`,
  },
  {
    id: "proot",
    step: "05",
    badge: "PROOT LINUX",
    title: "PRoot + Ubuntu 24.04.5",
    file: "runtime/ProotCommand.kt · jniLibs/*.so",
    protocol: "arm64 ELF execve · Kernel 6.2.1-PRoot",
    summary:
      "Executes unmodified Ubuntu 24.04.5 arm64 ELF binaries inside Android app sandbox (filesDir/rootfs) via libproot.so + libtalloc.so.2, binding virtualized /proc/{stat,loadavg,uptime} and syncing auth.json live.",
    x: 816,
    y: 72,
    w: 164,
    h: 98,
    zone: "linux",
    details: [
      { label: "Kernel Spoof", value: "6.2.1-PRoot-Distro (--root-id)" },
      { label: "Runtime Bin", value: "opencode v1.19.4 (linux-arm64)" },
      { label: "Rootfs Dir", value: "filesDir/rootfs (Ubuntu 24.04.5)" },
      { label: "Seccomp Guard", value: "Auto PROOT_NO_SECCOMP=1 retry" },
    ],
    codeSnippet: `--bind=\${fake}/stat:/proc/stat
--bind=\${fake}/loadavg:/proc/loadavg
--bind=/dev/urandom:/dev/random
env -i HOME=/root PATH=... TERM=xterm-256color`,
  },
];

export function PocketArchitecture() {
  const uid = useId().replace(/:/g, "");
  const [selectedId, setSelectedId] = useState<string>("proot");

  const active = POCKET_LAYERS.find((l) => l.id === selectedId) ?? POCKET_LAYERS[4]!;
  const arrowMutedId = `pk-arr-m-${uid}`;
  const arrowAccentId = `pk-arr-a-${uid}`;
  const arrowGreenId = `pk-arr-g-${uid}`;

  return (
    <section id="architecture" className="scroll-mt-24 relative py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="kr-para bg-[var(--accent-soft)] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--accent)]">
              <span className="kr-unskew">Internal System Architecture · Click Any Layer</span>
            </span>
            <h2 className="mt-4 font-display text-[2.1rem] font-bold leading-[1.08] tracking-[-0.04em] text-[var(--text-primary)] sm:text-[2.75rem]">
              From Jetpack Compose down to{" "}
              <span className="relative inline-block text-[#0055ff] dark:text-[#60a5fa]">
                arm64 Linux execve()
                <TrazoCrayonUnderline color="#0055ff" variant="arc" className="mt-0.5" />
              </span>
              .
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
            Every layer runs locally on-device across loopback ports <code className="font-mono">:4096</code> and{" "}
            <code className="font-mono">:4097</code> — zero cloud VM, zero SSH tunneling needed.
          </p>
        </div>

        {/* Interactive Orthogonal Drafting Blueprint with Trazo Tape, Brackets & Parallelogram Selector */}
        <div className="kr-box-3d relative mt-10 bg-[var(--panel-bg)] p-1.5 sm:p-2">
          <div className="pointer-events-none absolute -left-3 -top-3 z-20 hidden sm:block" aria-hidden="true">
            <TrazoTape size={56} rotate={-28} />
          </div>
          <div className="pointer-events-none absolute -bottom-6 right-8 z-20 hidden sm:block" aria-hidden="true">
            <TrazoLoopArrow size={44} rotate={-12} />
          </div>

          <div className="drafting-grid relative overflow-hidden rounded-[12px] border border-[var(--panel-border)] p-5 sm:p-8">
            <div className="pointer-events-none absolute right-4 top-4 opacity-50" aria-hidden="true">
              <TrazoCornerBrackets size={28} />
            </div>

            {/* Interactive Parallelogram Layer Controls */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {POCKET_LAYERS.map((layer) => {
                  const sel = layer.id === active.id;
                  return (
                    <button
                      key={layer.id}
                      type="button"
                      onClick={() => setSelectedId(layer.id)}
                      className={`kr-para kr-para-interactive px-3 py-1.5 font-mono text-[11px] font-bold transition-colors ${
                        sel
                          ? "bg-[#0055ff] text-white border-[#0055ff]"
                          : "bg-[var(--panel-bg)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      <span className="kr-unskew">
                        #{layer.step} {layer.title.split(" ")[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
              <span className="kr-para bg-[var(--emerald-soft)] px-3 py-1 font-mono text-[10.5px] font-bold text-[var(--emerald)]">
                <span className="kr-unskew">● 100% On-Device Execution</span>
              </span>
            </div>

            <div className="overflow-x-auto pb-2">
              <svg
                viewBox="0 0 1004 256"
                className="block h-auto w-full min-w-[780px]"
                role="img"
                aria-label="KodoPocket 5-layer Android and Ubuntu 24.04 proot internal architecture"
              >
                <defs>
                  <marker id={arrowMutedId} markerWidth="7" markerHeight="6" refX="6" refY="3" orient="auto">
                    <polygon points="0 0, 7 3, 0 6" fill="var(--text-tertiary)" />
                  </marker>
                  <marker id={arrowAccentId} markerWidth="7" markerHeight="6" refX="6" refY="3" orient="auto">
                    <polygon points="0 0, 7 3, 0 6" fill="var(--accent)" />
                  </marker>
                  <marker id={arrowGreenId} markerWidth="7" markerHeight="6" refX="6" refY="3" orient="auto">
                    <polygon points="0 0, 7 3, 0 6" fill="var(--emerald)" />
                  </marker>
                </defs>

                {/* Process & Trust Zones */}
                <rect
                  x="10"
                  y="14"
                  width="392"
                  height="180"
                  rx="10"
                  fill="currentColor"
                  fillOpacity="0.025"
                  stroke="var(--divide)"
                  strokeWidth="1"
                  className="text-[var(--text-primary)]"
                />
                <text
                  x="24"
                  y="32"
                  fill="var(--text-tertiary)"
                  fontSize="8.5"
                  fontFamily="var(--font-mono), monospace"
                  letterSpacing="0.12em"
                >
                  ANDROID UI &amp; LOOPBACK CLIENT (:4096 / SSE)
                </text>

                <rect
                  x="410"
                  y="14"
                  width="188"
                  height="180"
                  rx="10"
                  fill="currentColor"
                  fillOpacity="0.03"
                  stroke="var(--accent-border)"
                  strokeWidth="1"
                  strokeDasharray="6,3"
                  className="text-[var(--accent)]"
                />
                <text
                  x="504"
                  y="32"
                  fill="var(--accent)"
                  fontSize="8.5"
                  fontFamily="var(--font-mono), monospace"
                  letterSpacing="0.11em"
                  textAnchor="middle"
                >
                  PHONE MCP &amp; VAULT (:4097)
                </text>

                <rect
                  x="606"
                  y="14"
                  width="388"
                  height="180"
                  rx="10"
                  fill="currentColor"
                  fillOpacity="0.025"
                  stroke="var(--emerald)"
                  strokeOpacity="0.35"
                  strokeWidth="1"
                  className="text-[var(--emerald)]"
                />
                <text
                  x="620"
                  y="32"
                  fill="var(--emerald)"
                  fontSize="8.5"
                  fontFamily="var(--font-mono), monospace"
                  letterSpacing="0.12em"
                >
                  PROOT SANDBOX · UBUNTU 24.04.5 + OPENCODE
                </text>

                {/* Forward & IPC Connectors */}
                {[
                  { from: 192, to: 218, label: "STATE", active: selectedId === "compose" || selectedId === "sse" },
                  { from: 390, to: 416, label: "MCP", active: selectedId === "sse" || selectedId === "bridge" },
                  { from: 588, to: 614, label: "PROC", active: selectedId === "bridge" || selectedId === "service" },
                  { from: 786, to: 812, label: "EXEC", active: selectedId === "service" || selectedId === "proot" },
                ].map((edge) => (
                  <g key={edge.label}>
                    <path
                      d={`M ${edge.from},121 H ${edge.to}`}
                      fill="none"
                      stroke={edge.active ? "var(--accent)" : "var(--text-tertiary)"}
                      strokeWidth="1.5"
                      markerEnd={`url(#${edge.active ? arrowAccentId : arrowMutedId})`}
                    />
                    <text
                      x={(edge.from + edge.to) / 2 + 2}
                      y="111"
                      textAnchor="middle"
                      fontSize="7.5"
                      fontFamily="var(--font-mono), monospace"
                      fill={edge.active ? "var(--accent)" : "var(--text-tertiary)"}
                    >
                      {edge.label}
                    </text>
                  </g>
                ))}

                {/* Return SSE + HTTP Bus from PRoot OpenCode Server back to UI */}
                <path
                  id={`pk-loop-${uid}`}
                  d="M 898,170 V 214 Q 898,222 890,222 H 116 Q 108,222 108,214 V 176"
                  fill="none"
                  stroke="var(--emerald)"
                  strokeWidth="1.45"
                  strokeDasharray="5,3"
                  markerEnd={`url(#${arrowGreenId})`}
                />
                <circle r="3.4" fill="var(--emerald)">
                  <animateMotion dur="3.4s" repeatCount="indefinite" rotate="auto">
                    <mpath href={`#pk-loop-${uid}`} />
                  </animateMotion>
                </circle>
                <circle r="3.4" fill="var(--accent)">
                  <animateMotion dur="3.4s" begin="1.7s" repeatCount="indefinite" rotate="auto">
                    <mpath href={`#pk-loop-${uid}`} />
                  </animateMotion>
                </circle>
                <rect
                  x="336"
                  y="211"
                  width="332"
                  height="20"
                  rx="6"
                  fill="var(--panel-bg)"
                  stroke="var(--emerald)"
                  strokeOpacity="0.45"
                  strokeWidth="0.9"
                />
                <text
                  x="502"
                  y="224"
                  textAnchor="middle"
                  fontSize="8.5"
                  fontFamily="var(--font-mono), monospace"
                  fontWeight="600"
                  fill="var(--emerald)"
                >
                  LIVE LOCALHOST BUS · http://127.0.0.1:4096 (/global/event SSE)
                </text>

                {/* Interactive Layer Nodes */}
                {POCKET_LAYERS.map((layer) => {
                  const isSel = layer.id === active.id;
                  return (
                    <g
                      key={layer.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => setSelectedId(layer.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setSelectedId(layer.id);
                        }
                      }}
                      className="cursor-pointer outline-none"
                    >
                      <rect
                        x={layer.x}
                        y={layer.y}
                        width={layer.w}
                        height={layer.h}
                        rx="9"
                        fill="var(--panel-bg)"
                      />
                      <rect
                        x={layer.x}
                        y={layer.y}
                        width={layer.w}
                        height={layer.h}
                        rx="9"
                        fill={isSel ? "var(--accent-soft)" : "var(--panel-bg)"}
                        stroke={isSel ? "var(--accent)" : "var(--panel-border)"}
                        strokeWidth={isSel ? "1.7" : "1.1"}
                      />
                      <rect
                        x={layer.x + 10}
                        y={layer.y + 10}
                        width="68"
                        height="15"
                        rx="4"
                        fill="transparent"
                        stroke={isSel ? "var(--accent)" : "var(--divide)"}
                        strokeWidth="0.8"
                      />
                      <text
                        x={layer.x + 44}
                        y={layer.y + 20.5}
                        textAnchor="middle"
                        fontSize="7.3"
                        fontFamily="var(--font-mono), monospace"
                        fontWeight="600"
                        fill={isSel ? "var(--accent)" : "var(--text-tertiary)"}
                      >
                        {layer.badge}
                      </text>
                      <text
                        x={layer.x + layer.w - 11}
                        y={layer.y + 21}
                        textAnchor="end"
                        fontSize="10"
                        fontFamily="var(--font-mono), monospace"
                        fontWeight="700"
                        fill={isSel ? "var(--accent)" : "var(--text-tertiary)"}
                      >
                        #{layer.step}
                      </text>
                      <text
                        x={layer.x + 11}
                        y={layer.y + 49}
                        fontSize="11.2"
                        fontWeight="700"
                        fontFamily="var(--font-display), sans-serif"
                        fill="var(--text-primary)"
                      >
                        {layer.title}
                      </text>
                      <text
                        x={layer.x + 11}
                        y={layer.y + 66}
                        fontSize="7.3"
                        fontFamily="var(--font-mono), monospace"
                        fill="var(--text-secondary)"
                      >
                        {layer.file.split("·")[0]?.trim()}
                      </text>
                      <line
                        x1={layer.x + 11}
                        x2={layer.x + layer.w - 11}
                        y1={layer.y + 77}
                        y2={layer.y + 77}
                        stroke="var(--subtle-divide)"
                        strokeWidth="0.8"
                      />
                      <text
                        x={layer.x + 11}
                        y={layer.y + 90}
                        fontSize="7.6"
                        fontFamily="var(--font-mono), monospace"
                        fill={isSel ? "var(--accent)" : "var(--text-tertiary)"}
                      >
                        {layer.details[0]?.value.slice(0, 26)}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Active Layer Engineering Specification + Code Inspector */}
            <div className="mt-5 grid grid-cols-1 gap-6 border-t border-[var(--subtle-divide)] pt-6 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="rounded-lg bg-[#0055ff] px-2.5 py-1 font-mono text-[11px] font-semibold text-white">
                    Layer #{active.step}
                  </span>
                  <span className="font-mono text-xs text-[var(--text-secondary)]">
                    {active.file}
                  </span>
                </div>
                <h3 className="mt-3 font-display text-xl font-bold text-[var(--text-primary)]">
                  {active.title} — {active.protocol}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {active.summary}
                </p>

                <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {active.details.map((d) => (
                    <div
                      key={d.label}
                      className="rounded-xl border border-[var(--panel-border)] bg-[var(--page-bg)]/80 px-3.5 py-2.5"
                    >
                      <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-tertiary)]">
                        {d.label}
                      </div>
                      <div className="mt-0.5 font-mono text-xs font-semibold text-[var(--text-primary)]">
                        {d.value}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="flex h-full flex-col justify-between rounded-2xl border border-white/10 bg-[#0b0d12] p-4 font-mono text-xs text-[#e2e8f0]">
                  <div>
                    <div className="mb-2.5 flex items-center justify-between border-b border-white/10 pb-2 text-[10.5px] text-slate-400">
                      <span className="inline-flex items-center gap-1.5">
                        <KubaiIcon name="code" mode="line" size={13} color="#60a5fa" />
                        <span>standalone/{active.file.split("·")[0]?.trim()}</span>
                      </span>
                      <span className="text-[#30d158]">verified source</span>
                    </div>
                    <pre className="overflow-x-auto whitespace-pre-wrap leading-relaxed text-[#93c5fd]">
                      <code>{active.codeSnippet}</code>
                    </pre>
                  </div>
                  <div className="mt-4 border-t border-white/10 pt-2.5 text-[10.5px] text-slate-400">
                    Click any schematic block (#01–#05) above to trace data and process boundaries.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
