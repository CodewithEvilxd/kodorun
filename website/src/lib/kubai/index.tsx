"use client";

import { useEffect, useId, useMemo, useRef, type CSSProperties, type SVGProps } from "react";
import lineData from "./line-data.json";
import duoData from "./duo-data.json";
// Browser runtimes pulled directly from github.com/kubai087/kubai-icons (MIT)
import { animate, bindTrigger } from "./core/runtime.js";
import { line, lineIconMarkup, type LINE_VARIANTS } from "./core/line.js";
import { duo, duoMarkup } from "./core/duotone.js";

export type KubaiLineName = keyof typeof lineData;
export type KubaiDuoName = keyof typeof duoData;
export type KubaiIconName = KubaiLineName | KubaiDuoName;
export type KubaiStyleMode = "line" | "duotone";
export type KubaiLineVariant = (typeof LINE_VARIANTS)[number];

interface KubaiRuntimeController {
  hover: (next: boolean, instant?: boolean) => void;
  state: (next: Record<string, unknown>, instant?: boolean) => void;
  destroy: () => void;
}

export interface KubaiIconProps extends Omit<SVGProps<SVGSVGElement>, "name" | "color"> {
  name: KubaiIconName;
  mode?: KubaiStyleMode;
  variant?: KubaiLineVariant;
  strokeWidth?: number;
  size?: number;
  color?: string;
  trigger?: "hover" | "parent" | "none";
  hovered?: boolean;
  title?: string;
  className?: string;
  style?: CSSProperties;
}

const iconCache = new Map<string, ReturnType<typeof line> | ReturnType<typeof duo>>();

function getIconDef(name: KubaiIconName, mode: KubaiStyleMode) {
  const effectiveMode: KubaiStyleMode =
    mode === "duotone" && name in duoData
      ? "duotone"
      : name in lineData
        ? "line"
        : "duotone";
  const cacheKey = `${effectiveMode}:${name}`;
  const cached = iconCache.get(cacheKey);
  if (cached) return { icon: cached, effectiveMode };

  if (effectiveMode === "duotone") {
    const raw = duoData[name as KubaiDuoName];
    const built = duo(name, duoMarkup(raw), raw.moves, undefined, undefined);
    iconCache.set(cacheKey, built);
    return { icon: built, effectiveMode };
  }

  const raw = lineData[name as KubaiLineName];
  const built = line(name, raw);
  iconCache.set(cacheKey, built);
  return { icon: built, effectiveMode };
}

export function KubaiIcon({
  name,
  mode = "line",
  variant = "outline",
  strokeWidth = 2,
  size = 20,
  color,
  trigger = "parent",
  hovered,
  title,
  className,
  style,
  ...rest
}: KubaiIconProps) {
  const reactId = useId();
  const safeId = "kr" + reactId.replace(/[^a-zA-Z0-9_-]/g, "");
  const svgRef = useRef<SVGSVGElement | null>(null);
  const ctlRef = useRef<KubaiRuntimeController | null>(null);

  const { icon } = useMemo(() => getIconDef(name, mode), [name, mode]);

  const rawMarkup =
    icon.style === "line"
      ? lineIconMarkup(icon, { strokeWidth, variant })
      : icon.markup;

  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const inner = useMemo(
    () => ({
      __html: (title ? `<title>${esc(title)}</title>` : "") + rawMarkup.replace(/__K__/g, safeId),
    }),
    [rawMarkup, safeId, title]
  );

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const ctl = animate(svg, icon, { variant }) as KubaiRuntimeController;
    ctlRef.current = ctl;

    let unbind: (() => void) | undefined;
    if (trigger !== "none") {
      const host =
        trigger === "parent"
          ? svg.closest("[data-kubai-trigger]") || svg.parentElement || svg
          : svg;
      unbind = bindTrigger(host, ctl, icon) as () => void;
    }

    return () => {
      unbind?.();
      ctl.destroy();
      ctlRef.current = null;
    };
  }, [icon, inner, trigger, variant]);

  useEffect(() => {
    if (hovered !== undefined) {
      ctlRef.current?.hover(hovered);
    }
  }, [hovered]);

  return (
    <svg
      ref={svgRef}
      xmlns="http://www.w3.org/2000/svg"
      viewBox={icon.viewBox || "0 0 24 24"}
      width={size}
      height={size}
      fill="none"
      overflow="visible"
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      className={[
        "kubai-icon inline-block shrink-0",
        icon.style === "duotone" ? "kubai-duotone" : "kubai-line",
        `kubai-icon-${name}`,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={{
        ...(color ? { color } : null),
        ...style,
      }}
      dangerouslySetInnerHTML={inner}
      {...rest}
    />
  );
}
