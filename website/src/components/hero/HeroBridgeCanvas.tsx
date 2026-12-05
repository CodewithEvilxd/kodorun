"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { fitCamera, screenOf } from "@/lib/studio-rig/camera";
import {
  buildKodoRunScene,
  type KodoRunSceneState,
} from "@/lib/studio-rig/parts";
import { clamp, n1, samplePolyline, type V3 } from "@/lib/studio-rig/vec";

type BridgeMode = KodoRunSceneState["mode"];

const MODE_META: Record<
  BridgeMode,
  {
    id: BridgeMode;
    label: string;
    packetOut: string;
    packetIn: string;
    screenTitle: string;
    screenLines: readonly { text: string; tone: "muted" | "accent" | "good" | "amber" | "base" }[];
    chip: string;
    relayNote: string;
  }
> = {
  ai: {
    id: "ai",
    label: "AI Agent",
    packetOut: "ai.prompt (Claude Code)",
    packetIn: "diff +48/-12 auth/jwt.ts",
    screenTitle: "Agent · Claude",
    screenLines: [
      { text: "~/api  pair 84K-9M2", tone: "muted" },
      { text: "> harden ticket auth", tone: "accent" },
      { text: "+ verifyTicket(t, id)", tone: "good" },
      { text: "- rawQuery(param)", tone: "amber" },
      { text: "bun test: 42 passed", tone: "good" },
    ],
    chip: "[ Approve Diff ]",
    relayNote: "gateway.kodorun.dev forwards sealed L2 frames · 0B plaintext",
  },
  pty: {
    id: "pty",
    label: "24fps PTY",
    packetOut: "terminal.write (stdin)",
    packetIn: "wezterm dirty-row delta",
    screenTitle: "kodorun-pty · 24fps",
    screenLines: [
      { text: "$ make test --api", tone: "amber" },
      { text: "[cli] v2 ok (28/28)", tone: "good" },
      { text: "[pty] diff 41B json", tone: "accent" },
      { text: "[proxy] wss active", tone: "good" },
      { text: "ESC  CTRL  TAB  UP", tone: "muted" },
    ],
    chip: "24.0 fps · Dirty Rows",
    relayNote: "Rust wezterm engine renders ANSI natively at 24fps JSON diffs",
  },
  git: {
    id: "git",
    label: "Git & Diffs",
    packetOut: "git.stage + fs.write",
    packetIn: "hunk delta + CodeMirror",
    screenTitle: "Git & CodeMirror",
    screenLines: [
      { text: "main · 2 staged hunks", tone: "muted" },
      { text: "M cli/src/v2.ts", tone: "good" },
      { text: "M pty/src/diff.rs", tone: "good" },
      { text: "localhost:3000 -> 200", tone: "accent" },
      { text: "http inspect: 312B", tone: "base" },
    ],
    chip: "[ Commit & Push ]",
    relayNote: "Mobile CodeMirror editor, Git hunk staging & localhost port forward",
  },
  crypto: {
    id: "crypto",
    label: "V2 E2EE Wire",
    packetOut: "XChaCha20-Poly1305 AEAD",
    packetIn: "0x4C 0x32 ('L2') sealed",
    screenTitle: "V2 Transport · L2",
    screenLines: [
      { text: "hello: kodorun_v2", tone: "accent" },
      { text: "X25519 key agreement", tone: "base" },
      { text: "c2s / s2c keygen", tone: "good" },
      { text: "XChaCha20 + Poly1305", tone: "amber" },
      { text: "Relay: 0B plaintext", tone: "good" },
    ],
    chip: "AEAD Verified",
    relayNote: "0x4C 0x32 magic header · 192-bit nonce · 128-bit Poly1305 tag",
  },
};

const MODES: readonly BridgeMode[] = ["ai", "pty", "git", "crypto"];

const SCENE_ENVELOPE: readonly V3[] = [
  [-63, -23, 0],
  [63, 24, 0],
  [-63, 24, 41],
  [63, -23, 41],
];

const AGENT_LABELS: Record<KodoRunSceneState["agentId"], string> = {
  claude: "Claude",
  codex: "Codex",
  gemini: "Gemini",
  antigravity: "Antigravity",
  cursor: "Cursor",
  opencode: "OpenCode",
};

const AGENT_CYCLE: readonly KodoRunSceneState["agentId"][] = [
  "claude",
  "codex",
  "gemini",
  "antigravity",
  "cursor",
  "opencode",
];

function toneColor(
  tone: "muted" | "accent" | "good" | "amber" | "base",
): string {
  switch (tone) {
    case "accent":
      return "#60a5fa";
    case "good":
      return "#34d399";
    case "amber":
      return "#fbbf24";
    case "muted":
      return "#94a3b8";
    default:
      return "#e2e8f0";
  }
}

export function HeroBridgeCanvas() {
  const uid = useId().replace(/:/g, "");
  const [mode, setMode] = useState<BridgeMode>("ai");
  const [exploded, setExploded] = useState(false);
  const [agentIdx, setAgentIdx] = useState(0);
  const [orbit, setOrbit] = useState<{ azimuth: number; elevation: number }>({
    azimuth: -70,
    elevation: 28,
  });

  const dragRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    az: number;
    el: number;
  }>({ active: false, startX: 0, startY: 0, az: -70, el: 28 });

  const shuttleOutRef = useRef<SVGUseElement | null>(null);
  const shuttleInRef = useRef<SVGUseElement | null>(null);
  const screenClipId = `scr-${uid}`;
  const c2sId = `sh-c2s-${uid}`;
  const s2cId = `sh-s2c-${uid}`;

  const cam = useMemo(
    () =>
      fitCamera(
        SCENE_ENVELOPE,
        { x: 38, y: 66, w: 604, h: 256 },
        orbit.azimuth,
        orbit.elevation,
      ),
    [orbit.azimuth, orbit.elevation],
  );

  const scene = useMemo(
    () =>
      buildKodoRunScene(cam, {
        mode,
        agentId: AGENT_CYCLE[agentIdx % AGENT_CYCLE.length]!,
        exploded,
        azimuth: orbit.azimuth,
        elevation: orbit.elevation,
        gearAngleRad: exploded ? Math.PI / 16 : 0,
      }),
    [cam, mode, agentIdx, exploded, orbit.azimuth, orbit.elevation],
  );

  // Subtle ambient cycling of active agent when not pinned to another mode
  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      setAgentIdx((i) => (i + 1) % AGENT_CYCLE.length);
    }, 3600);
    return () => window.clearInterval(id);
  }, []);

  // 60fps encrypted L2 packet shuttles traveling via pure SVG <use> transform updates (0 React re-renders)
  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    const t0 = performance.now();

    const tick = (now: number) => {
      const elapsed = Math.max(0, (now - t0) / 1000);
      const cycle = 3.2;
      const uOut = (elapsed % cycle) / cycle;
      const uIn = ((elapsed + cycle * 0.5) % cycle) / cycle;

      const ptOut =
        uOut < 0.48
          ? samplePolyline(scene.anchors.c2sPhoneToVault, uOut / 0.48).point
          : samplePolyline(scene.anchors.c2sVaultToHost, (uOut - 0.48) / 0.52).point;
      const ptIn =
        uIn < 0.48
          ? samplePolyline(scene.anchors.s2cHostToVault, uIn / 0.48).point
          : samplePolyline(scene.anchors.s2cVaultToPhone, (uIn - 0.48) / 0.52).point;

      const sOut = screenOf(cam, ptOut);
      const sIn = screenOf(cam, ptIn);

      if (shuttleOutRef.current) {
        const dx = sOut[0] - scene.originScreen[0];
        const dy = sOut[1] - scene.originScreen[1];
        shuttleOutRef.current.setAttribute("transform", `translate(${n1(dx)} ${n1(dy)})`);
      }
      if (shuttleInRef.current) {
        const dx = sIn[0] - scene.originScreen[0];
        const dy = sIn[1] - scene.originScreen[1];
        shuttleInRef.current.setAttribute("transform", `translate(${n1(dx)} ${n1(dy)})`);
      }
      raf = window.requestAnimationFrame(tick);
    };

    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [cam, scene]);

  const activeMeta = MODE_META[mode];
  const currentAgentId = AGENT_CYCLE[agentIdx % AGENT_CYCLE.length]!;
  const liveScreenTitle =
    mode === "ai" ? `Agent · ${AGENT_LABELS[currentAgentId]}` : activeMeta.screenTitle;
  const livePacketOut =
    mode === "ai" ? `ai.prompt (${AGENT_LABELS[currentAgentId]})` : activeMeta.packetOut;
  const isRotated =
    Math.abs(orbit.azimuth - -70) > 1 || Math.abs(orbit.elevation - 28) > 1;

  // Compute default static shuttle placement for SSR + first frame before rAF runs
  const initOutScreen = screenOf(cam, scene.anchors.c2sPhoneToVault[1]!);
  const initInScreen = screenOf(cam, scene.anchors.s2cHostToVault[1]!);

  return (
    <div className="kr-studio-rig relative w-full select-none">
      {/* Subtle floating hardware telemetry controls right above the rig */}
      <div className="mb-1 flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold text-[#0f172a] [text-shadow:0_1px_10px_rgba(255,255,255,0.75)] dark:text-[#e2e8f0] dark:[text-shadow:0_1px_12px_rgba(4,9,20,0.9)]">
          <span className="h-2 w-2 rounded-full bg-[var(--emerald)]" aria-hidden="true" />
          <span>V2 E2EE</span>
          <span className="text-[var(--text-tertiary)]">·</span>
          <span className="text-[var(--accent)]">L2 Binary Frame</span>
        </div>

        <div className="flex items-center gap-2">
          {isRotated && (
            <button
              type="button"
              onClick={() => setOrbit({ azimuth: -70, elevation: 28 })}
              className="rounded-lg border border-[var(--panel-border)] bg-[var(--panel-bg)]/85 px-2.5 py-1 font-mono text-[10.5px] font-medium text-[var(--text-secondary)] backdrop-blur-xs transition hover:text-[var(--text-primary)]"
            >
              Reset angle
            </button>
          )}
          <button
            type="button"
            onClick={() => setExploded((v) => !v)}
            aria-pressed={exploded}
            className={`kr-para kr-para-interactive px-3 py-1 font-mono text-[11px] font-semibold ${
              exploded
                ? "bg-[var(--accent)] text-white"
                : "bg-[var(--panel-bg)]/95 text-[var(--text-primary)]"
            }`}
          >
            <span className="kr-unskew gap-1.5">
              <span>{exploded ? "Assemble Rig" : "Explode Stack"}</span>
            </span>
          </button>
        </div>
      </div>

      {/* Main Pure-SVG 3-Point OKLab Isometric Studio Canvas (0ms SSR instant paint) */}
      <div
        className="relative cursor-grab active:cursor-grabbing"
        onPointerDown={(e) => {
          dragRef.current = {
            active: true,
            startX: e.clientX,
            startY: e.clientY,
            az: orbit.azimuth,
            el: orbit.elevation,
          };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!dragRef.current.active) return;
          const dx = e.clientX - dragRef.current.startX;
          const dy = e.clientY - dragRef.current.startY;
          setOrbit({
            azimuth: clamp(dragRef.current.az - dx * 0.22, -92, -46),
            elevation: clamp(dragRef.current.el + dy * 0.18, 17, 42),
          });
        }}
        onPointerUp={(e) => {
          dragRef.current.active = false;
          if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId);
          }
        }}
        onPointerCancel={() => {
          dragRef.current.active = false;
        }}
      >
        <svg
          viewBox="0 0 680 404"
          className="h-auto w-full overflow-visible drop-shadow-[0_14px_24px_rgba(15,23,42,0.12)] dark:drop-shadow-[0_18px_28px_rgba(0,0,0,0.58)]"
          role="img"
          aria-label="KodoRun 3D isometric architecture: Expo mobile client, encrypted blind relay vault, and CLI plus Rust wezterm PTY workstation"
        >
          <defs>
            <clipPath id={screenClipId}>
              <rect x="0" y="0" width="100" height="178" rx="9" />
            </clipPath>
            <g id={c2sId} dangerouslySetInnerHTML={{ __html: scene.shuttleC2sSvg }} />
            <g id={s2cId} dangerouslySetInnerHTML={{ __html: scene.shuttleS2cSvg }} />
          </defs>

          {/* 3-Point Studio Shaded Isometric Assemblies (Base Plinth, Dock, Phone, Relay Vault, Host Stack) */}
          <g dangerouslySetInnerHTML={{ __html: scene.staticSvg }} />

          {/* Live Projected 2D OLED Interface Flush on the 3D Smartphone Glass Plane */}
          <g transform={scene.screenSvgTransform} clipPath={`url(#${screenClipId})`}>
            <rect x="0" y="0" width="100" height="178" rx="9" fill="#090d16" />
            <rect x="4" y="16" width="92" height="1" fill="#1e293b" />
            <circle cx="11" cy="9.5" r="2.2" fill="#10b981" />
            <text
              x="17"
              y="12"
              fill="#e2e8f0"
              fontSize="6.6"
              fontFamily="var(--font-mono), monospace"
              fontWeight="600"
            >
              {liveScreenTitle}
            </text>

            {activeMeta.screenLines.map((ln, idx) => (
              <text
                key={ln.text}
                x="7"
                y={33 + idx * 21}
                fill={toneColor(ln.tone)}
                fontSize="5.6"
                fontFamily="var(--font-mono), monospace"
                fontWeight={ln.tone === "accent" || ln.tone === "good" ? "600" : "400"}
              >
                {ln.text}
              </text>
            ))}

            <rect
              x="7"
              y="144"
              width="86"
              height="20"
              rx="4"
              fill={mode === "crypto" ? "#059669" : "#0055ff"}
            />
            <text
              x="50"
              y="156.5"
              fill="#ffffff"
              fontSize="6.2"
              fontFamily="var(--font-mono), monospace"
              fontWeight="600"
              textAnchor="middle"
            >
              {activeMeta.chip}
            </text>
          </g>

          {/* Subtle Precision Engraving Projected Flat onto Upper Host Workstation Deck */}
          <g transform={scene.deckScreenTransform} opacity="0.72">
            <text
              x="0"
              y="0"
              fill="currentColor"
              className="text-slate-700 dark:text-slate-200"
              fontSize="7"
              fontFamily="var(--font-mono), monospace"
              fontWeight="600"
              letterSpacing="0.06em"
            >
              cli/ + kodorun-pty
            </text>
          </g>

          {/* 60fps Gliding Encrypted L2 Protocol Capsules */}
          <use
            ref={shuttleOutRef}
            href={`#${c2sId}`}
            transform={`translate(${n1(initOutScreen[0] - scene.originScreen[0])} ${n1(
              initOutScreen[1] - scene.originScreen[1],
            )})`}
          />
          <use
            ref={shuttleInRef}
            href={`#${s2cId}`}
            transform={`translate(${n1(initInScreen[0] - scene.originScreen[0])} ${n1(
              initInScreen[1] - scene.originScreen[1],
            )})`}
          />

          {/* Diagram-Design Horizontal Annotated Callouts with 2px Anchor Dots */}
          <CalloutLeader
            ax={scene.anchors.phoneTag[0]}
            ay={scene.anchors.phoneTag[1]}
            lx={Math.max(92, scene.anchors.phoneTag[0] - 8)}
            ly={24}
            title="app/ Client"
            sub="iOS · Android · Web"
            accent={false}
          />
          <CalloutLeader
            ax={scene.anchors.relayTag[0]}
            ay={scene.anchors.relayTag[1]}
            lx={scene.anchors.relayTag[0]}
            ly={22}
            title="Blind Relay Vault"
            sub="0B plaintext · XChaCha20"
            accent={mode === "crypto"}
          />
          <CalloutLeader
            ax={scene.anchors.agentTag[0]}
            ay={scene.anchors.agentTag[1]}
            lx={Math.min(578, scene.anchors.agentTag[0] + 18)}
            ly={24}
            title="Host Agent Bay"
            sub="Claude · Codex · Gemini · Cursor"
            accent={mode === "ai"}
          />
          <CalloutLeader
            ax={scene.anchors.ptyTag[0]}
            ay={scene.anchors.ptyTag[1]}
            lx={530}
            ly={374}
            title="kodorun-pty"
            sub="wezterm · 24fps JSON"
            accent={mode === "pty"}
          />
        </svg>
      </div>

      {/* Mode Switcher + Diagram-Design Live Wire Frame Strip */}
      <div className="mt-1 space-y-2.5">
        <div className="flex flex-wrap items-center justify-center gap-2">
          {MODES.map((m) => {
            const active = m === mode;
            return (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                aria-pressed={active}
                className={`kr-para kr-para-interactive px-3.5 py-1.5 font-mono text-[11px] font-semibold ${
                  active
                    ? "bg-[var(--accent)] text-white"
                    : "bg-[var(--panel-bg)]/95 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                <span className="kr-unskew">{MODE_META[m].label}</span>
              </button>
            );
          })}
        </div>

        {/* Diagram-Design L2 Bit-Frame Strip (shown crisply when inspecting wire/crypto or active stream) */}
        <div className="mx-auto max-w-lg rounded-xl border border-[var(--panel-border)] bg-[var(--panel-bg)]/85 px-3 py-2 backdrop-blur-sm">
          {mode === "crypto" ? (
            <div className="space-y-1">
              <div className="flex items-center justify-between font-mono text-[10px] text-[var(--text-tertiary)]">
                <span>L2 WIRE ENVELOPE · cli/src/transport/v2.ts</span>
                <span className="text-[var(--emerald)]">AEAD 256-bit</span>
              </div>
              <div className="grid grid-cols-12 overflow-hidden rounded-md border border-[var(--divide)] font-mono text-[9.5px]">
                <div className="col-span-2 border-r border-[var(--divide)] bg-[var(--page-bg)]/80 px-1.5 py-1 text-center font-semibold text-[var(--text-primary)]">
                  0x4C32
                </div>
                <div className="col-span-2 border-r border-[var(--divide)] bg-[var(--page-bg)]/80 px-1.5 py-1 text-center text-[var(--text-secondary)]">
                  0x01
                </div>
                <div className="col-span-3 border-r border-[var(--divide)] bg-[var(--page-bg)]/80 px-1.5 py-1 text-center text-[var(--amber)]">
                  Nonce 192b
                </div>
                <div className="col-span-5 bg-[var(--accent-soft)] px-1.5 py-1 text-center font-semibold text-[var(--accent)]">
                  XChaCha20 + Poly1305
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
              <span className="truncate text-[var(--text-primary)]">
                <span className="text-[var(--accent)]">&rarr;</span> {livePacketOut}
              </span>
              <span className="truncate text-[var(--emerald)]">
                &larr; {activeMeta.packetIn}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface CalloutLeaderProps {
  ax: number;
  ay: number;
  lx: number;
  ly: number;
  title: string;
  sub: string;
  accent: boolean;
}

function CalloutLeader({
  ax,
  ay,
  lx,
  ly,
  title,
  sub,
  accent,
}: CalloutLeaderProps) {
  const pillW = Math.max(title.length * 7.2, sub.length * 5.4) + 30;
  const pillH = 29;
  const pillX = clamp(lx - pillW / 2, 6, 680 - pillW - 6);
  const pillY = clamp(ly - pillH / 2, 2, 404 - pillH - 2);
  const isAbove = pillY + pillH < ay;
  const targetEdgeY = isAbove ? pillY + pillH : pillY;
  const targetEdgeX = clamp(ax, pillX + 12, pillX + pillW - 12);
  const midY = (ay + targetEdgeY) / 2;
  const pathD = `M${n1(ax)} ${n1(ay)}L${n1(ax)} ${n1(midY)}L${n1(targetEdgeX)} ${n1(midY)}L${n1(targetEdgeX)} ${n1(targetEdgeY)}`;
  const cx = pillX + pillW / 2;

  return (
    <g
      className={
        accent
          ? "text-[var(--accent)]"
          : "text-[#0f172a] dark:text-[#e2e8f0]"
      }
    >
      <path d={pathD} className="rig-leader-halo" />
      <path d={pathD} className="rig-leader-line" />
      <circle
        cx={n1(ax)}
        cy={n1(ay)}
        r="2.8"
        fill={accent ? "var(--accent)" : "currentColor"}
        stroke="var(--page-bg)"
        strokeWidth="1.2"
      />
      <rect
        x={n1(pillX)}
        y={n1(pillY)}
        width={n1(pillW)}
        height={pillH}
        rx="6"
        fill="var(--panel-bg)"
        fillOpacity="0.93"
        stroke={accent ? "var(--accent)" : "var(--panel-border)"}
        strokeWidth="1"
      />
      <text
        x={n1(cx)}
        y={n1(pillY + 12.5)}
        textAnchor="middle"
        fontSize="9.8"
        fontWeight="600"
        fontFamily="var(--font-display), sans-serif"
        fill={accent ? "var(--accent)" : "var(--text-primary)"}
      >
        {title}
      </text>
      <text
        x={n1(cx)}
        y={n1(pillY + 22.5)}
        textAnchor="middle"
        fontSize="7.7"
        fontFamily="var(--font-mono), monospace"
        fill="var(--text-tertiary)"
      >
        {sub}
      </text>
    </g>
  );
}
