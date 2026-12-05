"use client";

import { useId, useState } from "react";
import { ARCHITECTURE_NODES } from "@/data/kodorun";
import {
  TrazoCornerBrackets,
  TrazoLoopArrow,
  TrazoTape,
  TrazoCrayonUnderline,
} from "@/lib/trazo";

const NODE_LAYOUT: Record<
  string,
  { x: number; y: number; w: number; h: number; badge: string }
> = {
  client: { x: 24, y: 74, w: 164, h: 96, badge: "UI" },
  crypto: { x: 222, y: 74, w: 164, h: 96, badge: "AEAD" },
  relay: { x: 420, y: 74, w: 164, h: 96, badge: "WSS" },
  cli: { x: 618, y: 74, w: 164, h: 96, badge: "HOST" },
  pty: { x: 816, y: 74, w: 160, h: 96, badge: "CORE" },
};

export function ArchitectureSection() {
  const uid = useId().replace(/:/g, "");
  const [selectedId, setSelectedId] = useState<string>("crypto");
  const activeNode =
    ARCHITECTURE_NODES.find((node) => node.id === selectedId) ?? ARCHITECTURE_NODES[1]!;

  const arrowMutedId = `arch-arr-m-${uid}`;
  const arrowAccentId = `arch-arr-a-${uid}`;
  const arrowEmeraldId = `arch-arr-e-${uid}`;

  return (
    <section id="architecture" className="bg-[var(--page-bg)] py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.09em] text-[var(--accent)]">
              System Schematic · Click Any Node To Inspect
            </p>
            <h2 className="mt-3 font-display text-[2rem] font-semibold leading-[1.08] tracking-[-0.04em] text-[var(--text-primary)] sm:text-[2.65rem]">
              Five transparent layers.{" "}
              <span className="relative inline-block">
                Zero blind trust.
                <TrazoCrayonUnderline variant="arc" color="var(--accent)" className="mt-0.5" />
              </span>
            </h2>
          </div>
          <div className="flex items-center gap-2 font-mono text-[11.5px] text-[var(--text-tertiary)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" aria-hidden="true" />
            <span>Drafting Sheet · V2 Session Protocol</span>
          </div>
        </div>

        {/* Diagram-Design Orthogonal System Architecture Canvas */}
        <div className="relative mt-10">
          <span
            className="absolute -top-5 left-5 z-20 hidden cursor-pointer sm:inline-block"
            aria-hidden="true"
          >
            <TrazoTape size={48} rotate={-22} />
          </span>
          <span
            className="absolute -top-6 right-8 z-20 hidden cursor-pointer sm:inline-block"
            aria-hidden="true"
          >
            <TrazoLoopArrow size={44} rotate={-8} />
          </span>

          <div className="drafting-grid relative overflow-hidden rounded-2xl border border-[var(--panel-border)] px-4 pb-8 pt-10 shadow-[0_24px_48px_-28px_rgba(15,23,42,0.22)] sm:px-8 sm:pb-9 sm:pt-11">
            <div className="pointer-events-none absolute left-3 top-2.5 opacity-35" aria-hidden="true">
              <TrazoCornerBrackets size={24} />
            </div>
            <div
              className="pointer-events-none absolute bottom-2.5 right-3 rotate-180 opacity-35"
              aria-hidden="true"
            >
              <TrazoCornerBrackets size={24} />
            </div>

            <div className="overflow-x-auto pb-2">
              <svg
                viewBox="0 0 1000 258"
                className="block h-auto w-full min-w-[760px]"
                role="img"
                aria-label="KodoRun V2 architecture schematic showing trust boundaries and orthogonal message flow"
              >
                <defs>
                  <marker
                    id={arrowMutedId}
                    markerWidth="7"
                    markerHeight="6"
                    refX="6"
                    refY="3"
                    orient="auto"
                  >
                    <polygon points="0 0, 7 3, 0 6" fill="var(--text-tertiary)" />
                  </marker>
                  <marker
                    id={arrowAccentId}
                    markerWidth="7"
                    markerHeight="6"
                    refX="6"
                    refY="3"
                    orient="auto"
                  >
                    <polygon points="0 0, 7 3, 0 6" fill="var(--accent)" />
                  </marker>
                  <marker
                    id={arrowEmeraldId}
                    markerWidth="7"
                    markerHeight="6"
                    refX="6"
                    refY="3"
                    orient="auto"
                  >
                    <polygon points="0 0, 7 3, 0 6" fill="var(--emerald)" />
                  </marker>
                </defs>

                {/* Z-ORDER 1: Three Explicit Trust Boundary Zones */}
                <rect
                  x="10"
                  y="14"
                  width="390"
                  height="182"
                  rx="8"
                  fill="currentColor"
                  fillOpacity="0.02"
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
                  letterSpacing="0.14em"
                >
                  TRUSTED DEVICE · CLIENT KEYS NEVER LEAVE
                </text>

                <rect
                  x="408"
                  y="14"
                  width="188"
                  height="182"
                  rx="8"
                  fill="currentColor"
                  fillOpacity="0.03"
                  stroke="var(--panel-border)"
                  strokeWidth="1"
                  strokeDasharray="6,3"
                  className="text-[var(--amber)]"
                />
                <text
                  x="502"
                  y="32"
                  fill="var(--amber)"
                  fontSize="8.5"
                  fontFamily="var(--font-mono), monospace"
                  letterSpacing="0.12em"
                  textAnchor="middle"
                >
                  BLIND RELAY (0B PLAIN)
                </text>

                <rect
                  x="604"
                  y="14"
                  width="386"
                  height="182"
                  rx="8"
                  fill="currentColor"
                  fillOpacity="0.02"
                  stroke="var(--divide)"
                  strokeWidth="1"
                  className="text-[var(--text-primary)]"
                />
                <text
                  x="618"
                  y="32"
                  fill="var(--text-tertiary)"
                  fontSize="8.5"
                  fontFamily="var(--font-mono), monospace"
                  letterSpacing="0.14em"
                >
                  WORKSTATION HOST · LOCAL EXECUTION
                </text>

                {/* Z-ORDER 2: Orthogonal Connectors (r=8 elbows, straight forward & dashed return paths) */}
                {/* Client -> Crypto */}
                <path
                  d="M 188,112 H 217"
                  fill="none"
                  stroke={
                    selectedId === "client" || selectedId === "crypto"
                      ? "var(--accent)"
                      : "var(--text-tertiary)"
                  }
                  strokeWidth="1.4"
                  markerEnd={`url(#${
                    selectedId === "client" || selectedId === "crypto"
                      ? arrowAccentId
                      : arrowMutedId
                  })`}
                />
                <text
                  x="205"
                  y="102"
                  textAnchor="middle"
                  fontSize="7.5"
                  fontFamily="var(--font-mono), monospace"
                  fill="var(--text-tertiary)"
                >
                  RPC
                </text>

                {/* Crypto -> Blind Relay */}
                <path
                  d="M 386,112 H 415"
                  fill="none"
                  stroke={
                    selectedId === "crypto" || selectedId === "relay"
                      ? "var(--accent)"
                      : "var(--text-tertiary)"
                  }
                  strokeWidth="1.5"
                  markerEnd={`url(#${
                    selectedId === "crypto" || selectedId === "relay"
                      ? arrowAccentId
                      : arrowMutedId
                  })`}
                />
                <text
                  x="403"
                  y="102"
                  textAnchor="middle"
                  fontSize="7.5"
                  fontFamily="var(--font-mono), monospace"
                  fill="var(--accent)"
                >
                  L2
                </text>

                {/* Blind Relay -> Host CLI */}
                <path
                  d="M 584,112 H 613"
                  fill="none"
                  stroke={
                    selectedId === "relay" || selectedId === "cli"
                      ? "var(--accent)"
                      : "var(--text-tertiary)"
                  }
                  strokeWidth="1.5"
                  markerEnd={`url(#${
                    selectedId === "relay" || selectedId === "cli"
                      ? arrowAccentId
                      : arrowMutedId
                  })`}
                />
                <text
                  x="601"
                  y="102"
                  textAnchor="middle"
                  fontSize="7.5"
                  fontFamily="var(--font-mono), monospace"
                  fill="var(--accent)"
                >
                  WSS
                </text>

                {/* Host CLI -> Native Rust PTY & AI */}
                <path
                  d="M 782,112 H 811"
                  fill="none"
                  stroke={
                    selectedId === "cli" || selectedId === "pty"
                      ? "var(--accent)"
                      : "var(--text-tertiary)"
                  }
                  strokeWidth="1.4"
                  markerEnd={`url(#${
                    selectedId === "cli" || selectedId === "pty"
                      ? arrowAccentId
                      : arrowMutedId
                  })`}
                />
                <text
                  x="799"
                  y="102"
                  textAnchor="middle"
                  fontSize="7.5"
                  fontFamily="var(--font-mono), monospace"
                  fill="var(--text-tertiary)"
                >
                  STDIO
                </text>

                {/* Dashed Return Channel: 24fps dirty cell JSON & diff delta stream back to Phone */}
                <path
                  d="M 896,170 V 214 Q 896,222 888,222 H 114 Q 106,222 106,214 V 175"
                  fill="none"
                  stroke="var(--emerald)"
                  strokeWidth="1.25"
                  strokeDasharray="5,3"
                  markerEnd={`url(#${arrowEmeraldId})`}
                />
                <rect
                  x="398"
                  y="212"
                  width="208"
                  height="18"
                  rx="4"
                  fill="var(--panel-bg)"
                  stroke="var(--subtle-divide)"
                  strokeWidth="0.8"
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
                  24FPS DIRTY-CELL + DIFF STREAM (L2)
                </text>

                {/* Z-ORDER 3: Interactive Nodes */}
                {ARCHITECTURE_NODES.map((node) => {
                  const box = NODE_LAYOUT[node.id]!;
                  const isSelected = node.id === activeNode.id;
                  return (
                    <g
                      key={node.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => setSelectedId(node.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setSelectedId(node.id);
                        }
                      }}
                      className="cursor-pointer outline-none"
                    >
                      {/* Opaque cutout behind node per Diagram-Design spec */}
                      <rect
                        x={box.x}
                        y={box.y}
                        width={box.w}
                        height={box.h}
                        rx="7"
                        fill="var(--panel-bg)"
                      />
                      <rect
                        x={box.x}
                        y={box.y}
                        width={box.w}
                        height={box.h}
                        rx="7"
                        fill={isSelected ? "var(--accent-soft)" : "var(--panel-bg)"}
                        stroke={isSelected ? "var(--accent)" : "var(--panel-border)"}
                        strokeWidth={isSelected ? "1.6" : "1.1"}
                      />
                      {/* Micro badge + Step */}
                      <rect
                        x={box.x + 10}
                        y={box.y + 10}
                        width="38"
                        height="14"
                        rx="3"
                        fill="transparent"
                        stroke={isSelected ? "var(--accent)" : "var(--divide)"}
                        strokeWidth="0.8"
                      />
                      <text
                        x={box.x + 29}
                        y={box.y + 20}
                        textAnchor="middle"
                        fontSize="7.5"
                        fontFamily="var(--font-mono), monospace"
                        fontWeight="600"
                        fill={isSelected ? "var(--accent)" : "var(--text-tertiary)"}
                      >
                        {box.badge}
                      </text>
                      <text
                        x={box.x + box.w - 12}
                        y={box.y + 21}
                        textAnchor="end"
                        fontSize="10"
                        fontFamily="var(--font-mono), monospace"
                        fontWeight="700"
                        fill={isSelected ? "var(--accent)" : "var(--text-tertiary)"}
                      >
                        #{node.step}
                      </text>

                      {/* Node Primary Name & Sublabel */}
                      <text
                        x={box.x + 12}
                        y={box.y + 49}
                        fontSize="11.5"
                        fontWeight="600"
                        fontFamily="var(--font-display), sans-serif"
                        fill="var(--text-primary)"
                      >
                        {node.label}
                      </text>
                      <text
                        x={box.x + 12}
                        y={box.y + 66}
                        fontSize="7.5"
                        fontFamily="var(--font-mono), monospace"
                        fill="var(--text-secondary)"
                      >
                        {node.runtime}
                      </text>
                      <line
                        x1={box.x + 12}
                        x2={box.x + box.w - 12}
                        y1={box.y + 77}
                        y2={box.y + 77}
                        stroke="var(--subtle-divide)"
                        strokeWidth="0.8"
                      />
                      <text
                        x={box.x + 12}
                        y={box.y + 88}
                        fontSize="8"
                        fontFamily="var(--font-mono), monospace"
                        fill={isSelected ? "var(--accent)" : "var(--text-tertiary)"}
                      >
                        {node.metrics[0]?.value}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Clean Active Node Engineering Callout Readout Inside Drafting Sheet */}
            <div className="mt-5 border-t border-[var(--subtle-divide)] pt-6">
              <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
                <div className="lg:col-span-7">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="kr-para shrink-0 whitespace-nowrap bg-[var(--text-primary)] px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--page-bg)]">
                      <span className="kr-unskew">Callout #{activeNode.step}</span>
                    </span>
                    <span className="font-mono text-[12px] text-[var(--text-secondary)]">
                      {activeNode.protocol}
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-xl font-semibold tracking-[-0.025em] text-[var(--text-primary)]">
                    {activeNode.label} — {activeNode.runtime}
                  </h3>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-[var(--text-secondary)]">
                    {activeNode.summary}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 lg:col-span-5">
                  {activeNode.metrics.map((metric) => (
                    <div
                      key={metric.label}
                      className="rounded-xl border border-[var(--subtle-divide)] bg-[var(--page-bg)]/80 p-3.5"
                    >
                      <div className="font-mono text-[10.5px] uppercase tracking-[0.07em] text-[var(--text-tertiary)]">
                        {metric.label}
                      </div>
                      <div className="mt-1 font-mono text-[13px] font-semibold text-[var(--text-primary)]">
                        {metric.value}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
