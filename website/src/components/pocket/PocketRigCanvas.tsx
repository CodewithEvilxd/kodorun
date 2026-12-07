"use client";

import { memo, useEffect, useId, useMemo, useRef, useState } from "react";
import { MochiLock, MochiPhone, MochiPlug } from "@/components/icons/MochiIcons";
import { axesOf, fitCamera, screenOf, type Camera } from "@/lib/studio-rig/camera";
import {
  buildKodoPocketScene,
  type PocketRigMode,
  type PocketRigState,
} from "@/lib/studio-rig/pocket-parts";
import { n1, samplePolyline, type P2 } from "@/lib/studio-rig/vec";

const MODES: { id: PocketRigMode; label: string }[] = [
  { id: "vault", label: "AI Vault" },
  { id: "proot", label: "PRoot Linux" },
  { id: "mcp", label: "Phone MCP" },
  { id: "glisse", label: "Glisse UI" },
];

const MODE_LABELS: Record<
  PocketRigMode,
  {
    out: string;
    back: string;
    deckLine: string;
    phoneHeader: string;
    cardTag: string;
    cardTitle: string;
    line1: string;
    line2: string;
  }
> = {
  vault: {
    out: "auth.json",
    back: "vault",
    deckLine: "VAULT: MULTI-ACCT",
    phoneHeader: "Vault Synced",
    cardTag: "AGENTACCOUNTS.KT",
    cardTitle: "ChatGPT Go + Gemini",
    line1: "✓ OpenAI PKCE (:1455)",
    line2: "✓ Antigravity Rotate",
  },
  proot: {
    out: "execve()",
    back: "rootfs",
    deckLine: "PROOT: API 28",
    phoneHeader: "Ubuntu 24.04.5",
    cardTag: "PROOTCOMMAND.KT",
    cardTitle: "Kernel 6.2.1-PRoot",
    line1: "✓ libproot.so arm64",
    line2: "✓ /proc/{stat,loadavg}",
  },
  mcp: {
    out: ":4097/mcp",
    back: "sensor",
    deckLine: "BRIDGE: 127.0.0.1:4097",
    phoneHeader: "PhoneBridge MCP",
    cardTag: "SECURERANDOM TOKEN",
    cardTitle: "Device Hardware Bus",
    line1: "✓ POST /mcp sensors",
    line2: "✓ /llm ToolCallFix",
  },
  glisse: {
    out: ":4096 SSE",
    back: "events",
    deckLine: "OPENCODE v1.19.4",
    phoneHeader: "Glisse Compose",
    cardTag: "GLISSEGLASS.KT",
    cardTitle: "iOS 26 Liquid Glass",
    line1: "✓ 78% frosted glass",
    line2: "✓ /global/event stream",
  },
};

const BOX = { x: 24, y: 36, w: 724, h: 300 };
const BASE_VIEW_W = 780;
const BASE_VIEW_H = 428;
const VIEWBOX_STR = `0 0 ${BASE_VIEW_W} ${BASE_VIEW_H}`;

const WORLD_FIT_BOUNDS: readonly [number, number, number][] = [
  [-62, -22, 0],
  [62, 22, 0],
  [-62, 22, 44],
  [62, -22, 44],
];

// TRUE DEGREES matching camera.ts axesOf(deg) — gives crisp 3/4 studio separation!
const DEFAULT_AZIMUTH = -68;
const DEFAULT_ELEVATION = 27;

function smoothStep(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

const StaticRigLayer = memo(function StaticRigLayer({ html }: { html: string }) {
  return <g dangerouslySetInnerHTML={{ __html: html }} />;
});

function CalloutLeader({
  anchor,
  offset,
  label,
  tone,
}: {
  anchor: P2;
  offset: readonly [number, number];
  label: string;
  tone: "cobalt" | "teal" | "slate" | "amber";
}) {
  const ax = anchor[0];
  const ay = anchor[1];
  const tx = ax + offset[0];
  const ty = ay + offset[1];
  const dir = offset[0] >= 0 ? 1 : -1;
  const elbowX = tx - dir * 10;

  const textColor =
    tone === "cobalt"
      ? "text-[var(--accent)]"
      : tone === "teal"
        ? "text-[var(--emerald)]"
        : tone === "amber"
          ? "text-[var(--amber)]"
          : "text-[var(--text-primary)]";

  return (
    <g className={`pointer-events-none select-none ${textColor}`}>
      <path className="rig-leader-halo" d={`M${n1(ax)} ${n1(ay)}L${n1(elbowX)} ${n1(ty)}L${n1(tx)} ${n1(ty)}`} />
      <path className="rig-leader-line" d={`M${n1(ax)} ${n1(ay)}L${n1(elbowX)} ${n1(ty)}L${n1(tx)} ${n1(ty)}`} />
      <circle cx={ax} cy={ay} r={2.5} fill="currentColor" stroke="var(--stage)" strokeWidth={1.1} />
      <text
        x={tx + dir * 4}
        y={ty + 3.2}
        textAnchor={dir > 0 ? "start" : "end"}
        fontSize="10"
        fontWeight="700"
        fontFamily="var(--font-mono), monospace"
        letterSpacing="0.06em"
        fill="currentColor"
        stroke="var(--stage)"
        strokeWidth={3.5}
        strokeOpacity={0.92}
        strokeLinejoin="round"
        style={{ paintOrder: "stroke fill" }}
      >
        {label}
      </text>
    </g>
  );
}

export function PocketRigCanvas() {
  const uid = useId().replace(/:/g, "");
  const [mode, setMode] = useState<PocketRigMode>("vault");
  const [explodeTarget, setExplodeTarget] = useState(false);
  const [explodeValue, setExplodeValue] = useState(0);
  const [azimuth, setAzimuth] = useState(DEFAULT_AZIMUTH);
  const [elevation, setElevation] = useState(DEFAULT_ELEVATION);
  const [isDragging, setIsDragging] = useState(false);

  const explodeCurRef = useRef(0);
  const dragRef = useRef<{ x: number; y: number; az: number; el: number } | null>(null);
  const c2sARef = useRef<SVGUseElement | null>(null);
  const c2sBRef = useRef<SVGUseElement | null>(null);
  const s2cARef = useRef<SVGUseElement | null>(null);
  const s2cBRef = useRef<SVGUseElement | null>(null);

  useEffect(() => {
    const goal = explodeTarget ? 1 : 0;
    if (Math.abs(explodeCurRef.current - goal) < 0.002) {
      explodeCurRef.current = goal;
      setExplodeValue(goal);
      return;
    }
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const diff = goal - explodeCurRef.current;
      explodeCurRef.current += diff * Math.min(1, dt * 11);
      if (Math.abs(goal - explodeCurRef.current) < 0.004) {
        explodeCurRef.current = goal;
        setExplodeValue(goal);
        return;
      }
      setExplodeValue(explodeCurRef.current);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [explodeTarget]);

  const cam = useMemo<Camera>(
    () => fitCamera(WORLD_FIT_BOUNDS, BOX, azimuth, elevation),
    [azimuth, elevation],
  );

  const scene = useMemo(() => {
    const state: PocketRigState = { mode, explode: explodeValue };
    return buildKodoPocketScene(cam, state);
  }, [cam, mode, explodeValue]);

  const liveSceneRef = useRef({
    anchors: scene.anchors,
    originScreen: scene.originScreen,
    azimuth,
    elevation,
    cam,
  });
  useEffect(() => {
    liveSceneRef.current = {
      anchors: scene.anchors,
      originScreen: scene.originScreen,
      azimuth,
      elevation,
      cam,
    };
  }, [scene, azimuth, elevation, cam]);

  useEffect(() => {
    let raf = 0;
    const t0 = performance.now();
    const loop = (now: number) => {
      const { anchors, originScreen, azimuth: curAz, elevation: curEl, cam: curCam } =
        liveSceneRef.current;
      const ax = axesOf(curAz, curEl);
      const t = (now - t0) / 1000;

      const uOut = (t * 0.44) % 1;
      const uIn = (t * 0.38 + 0.5) % 1;

      const placeShuttle = (el: SVGUseElement | null, pts: typeof anchors.c2sPhoneToBridge, u: number) => {
        if (!el) return;
        const p = samplePolyline(pts, smoothStep(u)).point;
        const s = screenOf(curCam, p, ax);
        el.setAttribute("transform", `translate(${n1(s[0] - originScreen[0])} ${n1(s[1] - originScreen[1])})`);
      };

      const outSeg = uOut < 0.5 ? anchors.c2sPhoneToBridge : anchors.c2sBridgeToProot;
      const outLocal = uOut < 0.5 ? uOut * 2 : (uOut - 0.5) * 2;
      placeShuttle(c2sARef.current, outSeg, outLocal);
      placeShuttle(c2sBRef.current, uOut < 0.5 ? anchors.c2sBridgeToProot : anchors.c2sPhoneToBridge, outLocal);

      const inSeg = uIn < 0.5 ? anchors.s2cProotToBridge : anchors.s2cBridgeToPhone;
      const inLocal = uIn < 0.5 ? uIn * 2 : (uIn - 0.5) * 2;
      placeShuttle(s2cARef.current, inSeg, inLocal);
      placeShuttle(s2cBRef.current, uIn < 0.5 ? anchors.s2cBridgeToPhone : anchors.s2cProotToBridge, inLocal);

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const meta = MODE_LABELS[mode];
  const activeToneClass =
    mode === "proot"
      ? "text-[var(--emerald)]"
      : mode === "mcp"
        ? "text-[var(--amber)]"
        : "text-[var(--accent)]";

  return (
    <div className="kr-studio-rig relative select-none">
      {/* Floating Control Header */}
      <div className="mb-1.5 flex items-center justify-between gap-2 px-1">
        <span className="font-mono text-[10px] font-bold uppercase tracking-[0.09em] text-[var(--text-secondary)]">
          Drag to orbit · Double-click reset · 127.0.0.1
        </span>
        <button
          type="button"
          onClick={() => setExplodeTarget((v) => !v)}
          className={`kr-para kr-para-interactive px-3 py-1 font-mono text-[10.5px] font-bold ${
            explodeTarget
              ? "bg-[var(--accent)] text-white border-[var(--accent)]"
              : "bg-[var(--panel-bg)] text-[var(--text-primary)]"
          }`}
        >
          <span className="kr-unskew inline-flex items-center gap-1.5 whitespace-nowrap">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                explodeTarget ? "bg-white" : "bg-[var(--accent)]"
              }`}
            />
            {explodeTarget ? "Collapse Stack" : "Explode Stack"}
          </span>
        </button>
      </div>

      {/* Heavyweight 3/4 Studio Isometric Hardware Assembly */}
      <div
        className={`relative w-full overflow-visible ${isDragging ? "cursor-grabbing" : "cursor-grab"}`}
        onPointerDown={(e) => {
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          dragRef.current = { x: e.clientX, y: e.clientY, az: azimuth, el: elevation };
          setIsDragging(true);
        }}
        onPointerMove={(e) => {
          if (!dragRef.current) return;
          const dx = e.clientX - dragRef.current.x;
          const dy = e.clientY - dragRef.current.y;
          setAzimuth(dragRef.current.az + dx * 0.35);
          setElevation(Math.max(12, Math.min(58, dragRef.current.el + dy * 0.25)));
        }}
        onPointerUp={(e) => {
          if ((e.currentTarget as HTMLElement).hasPointerCapture(e.pointerId)) {
            (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
          }
          dragRef.current = null;
          setIsDragging(false);
        }}
        onDoubleClick={() => {
          setAzimuth(DEFAULT_AZIMUTH);
          setElevation(DEFAULT_ELEVATION);
          setExplodeTarget(false);
        }}
        title="Drag to inspect KodoPocket 3D cutaway · Double-click to reset view"
      >
        <svg
          viewBox={VIEWBOX_STR}
          className="block h-auto w-full overflow-visible"
          role="img"
          aria-label="3D isometric hardware cutaway: Android Smartphone Glisse UI, Sapphire Vault MCP Bridge, and Ubuntu 24.04 PRoot OpenCode Tower"
        >
          <defs>
            <g id={`${uid}-c2s`} dangerouslySetInnerHTML={{ __html: scene.shuttleC2sSvg }} />
            <g id={`${uid}-s2c`} dangerouslySetInnerHTML={{ __html: scene.shuttleS2cSvg }} />
          </defs>

          <StaticRigLayer html={scene.staticSvg} />

          {/* Crisp Glisse OLED UI on Titanium Smartphone [168 x 336] */}
          <g transform={scene.screenSvgTransform} className="pointer-events-none">
            <rect x="0" y="0" width="168" height="336" rx="18" fill="#070b14" />
            <rect x="10" y="12" width="148" height="28" rx="8" fill="#0055ff" fillOpacity="0.24" stroke="#3b82f6" strokeOpacity="0.45" />
            <circle cx="23" cy="26" r="4.5" fill="#30d158" />
            <text x="34" y="30" fill="#ffffff" fontSize="11.5" fontWeight="700" fontFamily="var(--font-display), sans-serif">
              KodoPocket
            </text>
            <text x="148" y="30" textAnchor="end" fill="#93c5fd" fontSize="9.5" fontWeight="700" fontFamily="var(--font-mono), monospace">
              v1.1
            </text>

            <rect x="10" y="50" width="148" height="72" rx="11" fill="#101829" stroke="#3b82f6" strokeOpacity="0.65" strokeWidth="1.2" />
            <text x="20" y="68" fill="#60a5fa" fontSize="8.5" fontWeight="700" fontFamily="var(--font-mono), monospace">
              {meta.cardTag}
            </text>
            <text x="20" y="88" fill="#f8fafc" fontSize="11.5" fontWeight="700" fontFamily="var(--font-display), sans-serif">
              {meta.cardTitle}
            </text>
            <text x="20" y="108" fill="#30d158" fontSize="9.5" fontWeight="700" fontFamily="var(--font-mono), monospace">
              ● {meta.phoneHeader}
            </text>

            <rect x="10" y="132" width="70" height="32" rx="8" fill="#10a37f" fillOpacity="0.26" stroke="#10a37f" strokeOpacity="0.6" />
            <text x="45" y="152" textAnchor="middle" fill="#a7f3d0" fontSize="10" fontWeight="700" fontFamily="var(--font-mono), monospace">
              ChatGPT
            </text>
            <rect x="88" y="132" width="70" height="32" rx="8" fill="#4285f4" fillOpacity="0.26" stroke="#60a5fa" strokeOpacity="0.6" />
            <text x="123" y="152" textAnchor="middle" fill="#bfdbfe" fontSize="10" fontWeight="700" fontFamily="var(--font-mono), monospace">
              Gemini
            </text>

            <rect x="10" y="174" width="148" height="106" rx="10" fill="#0b101b" stroke="#1e293b" strokeWidth="1.2" />
            <text x="20" y="196" fill="#94a3b8" fontSize="9" fontFamily="var(--font-mono), monospace">
              $ opencode serve
            </text>
            <text x="20" y="217" fill="#30d158" fontSize="9.5" fontWeight="700" fontFamily="var(--font-mono), monospace">
              {meta.line1}
            </text>
            <text x="20" y="238" fill="#60a5fa" fontSize="9.5" fontWeight="700" fontFamily="var(--font-mono), monospace">
              {meta.line2}
            </text>
            <text x="20" y="262" fill="#cbd5e1" fontSize="9" fontFamily="var(--font-mono), monospace">
              {meta.out} ⇄ {meta.back}
            </text>

            <rect x="14" y="290" width="140" height="34" rx="17" fill="#192234" stroke="#64748b" strokeOpacity="0.55" />
            <rect x="19" y="295" width="44" height="24" rx="12" fill="#0a84ff" />
            <text x="41" y="311" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="700" fontFamily="var(--font-mono), monospace">
              RUN
            </text>
            <text x="86" y="311" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="var(--font-mono), monospace">
              DEV
            </text>
            <text x="128" y="311" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="var(--font-mono), monospace">
              VM
            </text>
          </g>

          {/* Upper Engine Deck Flat Telemetry Display */}
          <g transform={scene.deckScreenTransform} className="pointer-events-none">
            <rect x="0" y="0" width="236" height="66" rx="7" fill="#090f1d" fillOpacity="0.92" stroke="#3b82f6" strokeOpacity="0.45" strokeWidth="1.3" />
            <circle cx="15" cy="21" r="4.5" fill="#30d158" />
            <text x="27" y="25" fill="#ffffff" fontSize="13" fontWeight="700" fontFamily="var(--font-mono), monospace">
              {meta.deckLine}
            </text>
            <text x="15" y="48" fill="#93c5fd" fontSize="11" fontFamily="var(--font-mono), monospace">
              ARM64 PRoot · {meta.out} ⇄ {meta.back}
            </text>
          </g>

          {/* Animated 60fps Loopback Shuttles */}
          <use ref={c2sARef} href={`#${uid}-c2s`} />
          <use ref={c2sBRef} href={`#${uid}-c2s`} />
          <use ref={s2cARef} href={`#${uid}-s2c`} />
          <use ref={s2cBRef} href={`#${uid}-s2c`} />

          {/* Clean Blueprint Leaders Placed Strictly in Open Margin Space */}
          <CalloutLeader anchor={scene.anchors.phoneTag} offset={[-14, -22]} label="GLISSE UI" tone="slate" />
          <CalloutLeader anchor={scene.anchors.bridgeTag} offset={[8, -28]} label="VAULT :4097" tone="amber" />
          <CalloutLeader anchor={scene.anchors.opencodeTag} offset={[10, -32]} label="OPENCODE :4096" tone="cobalt" />
          <CalloutLeader anchor={scene.anchors.prootTag} offset={[46, 16]} label="PROOT API 28" tone="teal" />
        </svg>
      </div>

      {/* Bottom Interactive Mode Switcher + Telemetry Strip */}
      <div className="mt-2.5 flex flex-col gap-2.5 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {MODES.map((m) => {
            const active = m.id === mode;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={`kr-para kr-para-interactive px-3 py-1.5 font-mono text-[11px] font-bold ${
                  active
                    ? "bg-[var(--accent)] text-white border-[var(--accent)]"
                    : "bg-[var(--panel-bg)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                <span className="kr-unskew whitespace-nowrap">{m.label}</span>
              </button>
            );
          })}
        </div>

        <div className="inline-flex w-fit shrink-0 items-center gap-2.5 whitespace-nowrap rounded-lg border border-[var(--panel-border)] bg-[var(--panel-bg)]/90 px-3 py-1.5 font-mono text-[10.5px] backdrop-blur-md">
          <span className={`inline-flex items-center gap-1 font-semibold ${activeToneClass}`}>
            <MochiPhone className="h-3.5 w-3.5" />
            {meta.out}
          </span>
          <span className="opacity-35">⇄</span>
          <span className="inline-flex items-center gap-1 text-[var(--emerald)]">
            <MochiLock className="h-3.5 w-3.5" />
            {meta.back}
          </span>
          <span className="opacity-35">·</span>
          <span className="inline-flex items-center gap-1 text-[var(--text-tertiary)]">
            <MochiPlug className="h-3 w-3" />
            On-Device
          </span>
        </div>
      </div>
    </div>
  );
}
