"use client";

import Link from "next/link";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "./ThemeToggle";
import { NavScrollProgress } from "./NavScrollProgress";
import { KubaiIcon } from "@/lib/kubai";
import { GitHubBrandIcon, KodoRunLogoMark } from "@/components/icons/BrandMarks";
import { KODORUN_PRODUCT } from "@/data/kodorun";

const KODO_RUN_LINKS = [
  { href: "/kodorun#workflow", sectionId: "workflow", label: "Workflow" },
  { href: "/kodorun#architecture", sectionId: "architecture", label: "Architecture" },
  { href: "/kodorun#features", sectionId: "features", label: "Capabilities" },
] as const;

const POCKET_LINKS = [
  { href: "/pocket#architecture", sectionId: "architecture", label: "Architecture" },
  { href: "/pocket#sandbox", sectionId: "sandbox", label: "PRoot" },
  { href: "/pocket#auth-vault", sectionId: "auth-vault", label: "Auth Vault" },
] as const;

const GATEWAY_LINKS = [
  { href: "/#compare", sectionId: "compare", label: "Compare" },
  { href: "/kodorun", sectionId: "kodorun", label: "KodoRun" },
  { href: "/pocket", sectionId: "pocket", label: "KodoPocket" },
] as const;

const RIGHT_LINKS = [
  { href: "/install", label: "Install" },
  { href: "/docs", label: "Docs" },
] as const;

const MOBILE_LINKS = [
  { href: "/", label: "Choose App (Gateway)", icon: "layers" as const },
  { href: "/kodorun", label: "KodoRun (PC Bridge)", icon: "terminal" as const },
  { href: "/pocket", label: "KodoPocket (Standalone APK)", icon: "smartphone" as const },
  { href: "/install", label: "Install CLI & App", icon: "laptop" as const },
  { href: "/docs", label: "Architecture Docs", icon: "layers" as const },
];

export function Navbar() {
  const uid = useId().replace(/:/g, "");
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("");

  const headerRef = useRef<HTMLElement | null>(null);
  const centerRef = useRef<HTMLDivElement | null>(null);
  const clipPathRef = useRef<SVGPathElement | null>(null);
  const outerLineRef = useRef<SVGPathElement | null>(null);
  const innerLineRef = useRef<SVGPathElement | null>(null);

  const unifiedClipId = `kr-notch-clip-${uid}`;
  const leftLinks =
    pathname === "/kodorun"
      ? KODO_RUN_LINKS
      : pathname === "/pocket"
        ? POCKET_LINKS
        : GATEWAY_LINKS;
  const effectiveActive = pathname === "/kodorun" || pathname === "/pocket" ? activeSection : "";

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) setOpen(false);
    };
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 18);
      if (y < 260) setActiveSection("");
    };
    onScroll();
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    if (pathname !== "/kodorun" && pathname !== "/pocket") return;
    const ids = (pathname === "/kodorun" ? KODO_RUN_LINKS : POCKET_LINKS).map((l) => l.sectionId);
    const els = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (els.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (window.scrollY < 260) {
          setActiveSection("");
          return;
        }
        const hit = entries
          .filter((e) => e.isIntersecting)
          .sort(
            (a, b) =>
              Math.abs(a.boundingClientRect.top - 180) -
              Math.abs(b.boundingClientRect.top - 180),
          );
        if (hit[0]?.target.id) {
          setActiveSection(hit[0].target.id);
        }
      },
      { rootMargin: "-18% 0px -62% 0px", threshold: [0, 0.2] },
    );

    for (const el of els) observer.observe(el);
    return () => observer.disconnect();
  }, [pathname]);

  // Synchronously compute ONE seamless single-layer clip-path & double hairline perimeter
  useLayoutEffect(() => {
    const header = headerRef.current;
    const center = centerRef.current;
    const clipNode = clipPathRef.current;
    const outerNode = outerLineRef.current;
    const innerNode = innerLineRef.current;
    if (!header || !center || !clipNode || !outerNode || !innerNode) return;

    const updateGeometry = () => {
      const w = header.clientWidth;
      const cw = center.offsetWidth;
      if (w <= 0 || cw <= 0) return;

      const cRect = center.getBoundingClientRect();
      const hRect = header.getBoundingClientRect();
      const leftEdge = Math.max(0, cRect.left - hRect.left);
      const rightEdge = Math.min(w, cRect.right - hRect.left);

      // Taper curve smoothly on narrow viewports so wings stay legible
      const shoulder = Math.min(w < 640 ? 22 : 54, leftEdge, w - rightEdge);
      const cOff = shoulder * 0.52;

      const clipD =
        `M 0 0 H ${w} V 40 H ${rightEdge + shoulder} ` +
        `C ${rightEdge + cOff} 40 ${rightEdge + cOff} 64 ${rightEdge} 64 ` +
        `H ${leftEdge} ` +
        `C ${leftEdge - cOff} 64 ${leftEdge - cOff} 40 ${leftEdge - shoulder} 40 ` +
        `H 0 Z`;

      const outerD =
        `M 0 39.5 H ${leftEdge - shoulder} ` +
        `C ${leftEdge - cOff} 39.5 ${leftEdge - cOff} 63.5 ${leftEdge} 63.5 ` +
        `H ${rightEdge} ` +
        `C ${rightEdge + cOff} 63.5 ${rightEdge + cOff} 39.5 ${rightEdge + shoulder} 39.5 ` +
        `H ${w}`;

      const innerD =
        `M 0 36 H ${leftEdge - shoulder} ` +
        `C ${leftEdge - cOff} 36 ${leftEdge - cOff} 60 ${leftEdge} 60 ` +
        `H ${rightEdge} ` +
        `C ${rightEdge + cOff} 60 ${rightEdge + cOff} 36 ${rightEdge + shoulder} 36 ` +
        `H ${w}`;

      clipNode.setAttribute("d", clipD);
      outerNode.setAttribute("d", outerD);
      innerNode.setAttribute("d", innerD);
    };

    updateGeometry();

    const ro = new ResizeObserver(updateGeometry);
    ro.observe(header);
    ro.observe(center);
    document.fonts?.ready?.then(updateGeometry);

    return () => ro.disconnect();
  }, []);

  const surfaceBg = scrolled
    ? "bg-[var(--page-bg)]/96 backdrop-blur-xl"
    : "bg-[var(--page-bg)]/88 backdrop-blur-lg";

  return (
    <>
      <header
        ref={headerRef}
        data-notch-navbar
        className="fixed inset-x-0 top-0 z-50 flex h-16 items-stretch justify-center px-0 select-none"
      >
        {/* Single Continuous Clipped Frosted Glass + Drop-Shadow Layer (Zero Vertical Seams) */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 transition-[filter] duration-300 ${
            scrolled
              ? "drop-shadow-[0_12px_24px_rgba(15,23,42,0.12)] dark:drop-shadow-[0_14px_28px_rgba(0,0,0,0.62)]"
              : "drop-shadow-[0_6px_16px_rgba(15,23,42,0.06)] dark:drop-shadow-[0_8px_20px_rgba(0,0,0,0.45)]"
          }`}
        >
          <div
            className={`absolute inset-0 transition-colors duration-200 ${surfaceBg}`}
            style={{
              clipPath: `url(#${unifiedClipId})`,
              WebkitClipPath: `url(#${unifiedClipId})`,
            }}
          />
        </div>

        {/* Continuous Single-Path Notch Geometry & Double Drafting Hairline */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-16 w-full overflow-visible"
        >
          <defs>
            <clipPath id={unifiedClipId} clipPathUnits="userSpaceOnUse">
              <path ref={clipPathRef} d="M 0 0 H 4000 V 64 H 0 Z" />
            </clipPath>
          </defs>
          <path
            ref={outerLineRef}
            fill="none"
            stroke="var(--text-primary)"
            strokeOpacity="0.14"
            strokeWidth="1"
            d="M 0 39.5 H 4000"
          />
          <path
            ref={innerLineRef}
            fill="none"
            stroke="var(--text-primary)"
            strokeOpacity="0.05"
            strokeWidth="0.75"
            d="M 0 36 H 4000"
          />
        </svg>

        {/* Centered Interactive Notch Content + Bottom Cobalt Progress Tracer */}
        <div
          ref={centerRef}
          className="relative z-10 flex h-full max-w-[calc(100vw-28px)] shrink-0 items-center justify-between gap-3 px-3.5 sm:max-w-none sm:px-6 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:items-center lg:gap-4"
        >
          {/* Mobile Menu Trigger (below lg) */}
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            data-kubai-trigger
            aria-expanded={open}
            aria-label={open ? "Close navigation menu" : "Open navigation menu"}
            className="kr-para kr-para-interactive inline-flex h-8 w-8 shrink-0 justify-center bg-[var(--panel-bg)] text-[var(--text-primary)] lg:hidden"
          >
            <span className="kr-unskew">
              <KubaiIcon
                name={open ? "x" : "menu"}
                mode="line"
                size={16}
                trigger="parent"
              />
            </span>
          </button>

          {/* Desktop Left Navigation Trio */}
          <nav
            aria-label="Primary sections"
            className="hidden items-center justify-end gap-0.5 lg:flex"
          >
            {leftLinks.map((item) => {
              const isActive = effectiveActive === item.sectionId || pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[13px] font-medium transition-colors ${
                    isActive
                      ? "text-[var(--text-primary)]"
                      : "text-[var(--text-secondary)] hover:bg-[var(--panel-bg)]/80 hover:text-[var(--text-primary)]"
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-3 -bottom-0.5 h-[2px] rounded-full bg-[var(--accent)]"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Centered KodoRun Boxless Logo Emblem + Suite/Version Badge */}
          <Link
            href="/"
            onClick={() => setOpen(false)}
            className="group flex shrink-0 items-center justify-self-center gap-2 rounded-xl px-1.5 py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            <KodoRunLogoMark className="h-8 w-8 shrink-0 transition-transform duration-200 group-hover:scale-110 sm:h-9 sm:w-9" />
            <span className="font-display text-[16.5px] font-bold tracking-[-0.03em] text-[var(--text-primary)] sm:text-[17px]">
              {pathname === "/pocket" ? "KodoPocket" : "KodoRun"}
            </span>
            <span className="hidden items-center gap-1 rounded-full border border-[var(--panel-border)] bg-[var(--panel-bg)]/90 px-2 py-0.5 font-mono text-[9.5px] font-semibold text-[var(--text-secondary)] sm:inline-flex">
              <span
                className="h-1.5 w-1.5 rounded-full bg-[var(--emerald)]"
                aria-hidden="true"
              />
              <span>{pathname === "/pocket" ? "v1.1" : pathname === "/" ? "Suite" : "V1"}</span>
            </span>
          </Link>

          {/* Right Navigation + Controls */}
          <div className="flex shrink-0 items-center justify-start gap-2">
            <nav
              aria-label="Documentation and installation"
              className="hidden items-center gap-0.5 lg:flex"
            >
              {RIGHT_LINKS.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`relative whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[13px] font-medium transition-colors ${
                      isActive
                        ? "text-[var(--accent)]"
                        : "text-[var(--text-secondary)] hover:bg-[var(--panel-bg)]/80 hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
              {pathname !== "/" && (
                <Link
                  href={pathname === "/pocket" ? "/kodorun" : "/pocket"}
                  className={`relative ml-1 inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1 text-[12.5px] font-semibold transition-colors ${
                    pathname === "/pocket"
                      ? "border-[var(--panel-border)] bg-[var(--panel-bg)]/80 text-[var(--text-primary)] hover:border-[var(--accent)]"
                      : "border-[#0055ff]/35 bg-[#0055ff]/10 text-[#0055ff] hover:border-[#0055ff]/60 dark:text-[#60a5fa]"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      pathname === "/pocket" ? "bg-[var(--emerald)]" : "bg-[#0055ff]"
                    }`}
                    aria-hidden="true"
                  />
                  <span>{pathname === "/pocket" ? "KodoRun" : "KodoPocket"}</span>
                </Link>
              )}
            </nav>

            <span
              aria-hidden="true"
              className="mx-0.5 hidden h-4 w-px bg-[var(--divide)] lg:block"
            />

            <a
              href={KODORUN_PRODUCT.githubUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="KodoRun GitHub repository"
              className="kr-para kr-para-interactive hidden h-8 shrink-0 whitespace-nowrap bg-[var(--panel-bg)] px-2.5 text-[12.5px] font-semibold text-[var(--text-primary)] sm:inline-flex"
            >
              <span className="kr-unskew gap-1.5">
                <GitHubBrandIcon className="h-3.5 w-3.5" />
                <span className="hidden xl:inline">GitHub</span>
              </span>
            </a>

            <ThemeToggle />

            <Link
              href={pathname === "/pocket" ? "/pocket#release-apk" : "/install"}
              data-kubai-trigger
              className="kr-para kr-para-interactive inline-flex h-8 shrink-0 whitespace-nowrap bg-[var(--accent)] px-3 text-[12.5px] font-semibold text-white hover:brightness-110 sm:px-3.5"
            >
              <span className="kr-unskew gap-1.5">
                <KubaiIcon name="terminal" mode="line" size={14} trigger="parent" />
                <span className="hidden sm:inline">{pathname === "/pocket" ? "Get APK" : "Run CLI"}</span>
                <span className="sm:hidden">{pathname === "/pocket" ? "APK" : "CLI"}</span>
              </span>
            </Link>
          </div>

          <NavScrollProgress />
        </div>
      </header>

      {/* Mobile Drawer below CNC Notch */}
      {open && (
        <div
          className="fixed inset-x-3 top-[68px] z-40 mx-auto max-w-md lg:hidden"
          style={{ animation: "krSlideDown 200ms var(--ease-drawer)" }}
        >
          <div className="kr-box-3d bg-[var(--panel-bg)]/96 p-3.5 backdrop-blur-xl">
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {MOBILE_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--page-bg)] hover:text-[var(--text-primary)]"
                >
                  <KubaiIcon
                    name={item.icon}
                    mode="line"
                    size={16}
                    color="var(--accent)"
                  />
                  <span>{item.label}</span>
                </Link>
              ))}
            </nav>

            <div className="mt-3 flex items-center gap-2 border-t border-[var(--divide)] pt-3">
              <a
                href={KODORUN_PRODUCT.githubUrl}
                target="_blank"
                rel="noreferrer"
                onClick={() => setOpen(false)}
                className="kr-para kr-para-interactive flex-1 justify-center bg-[var(--page-bg)] py-2 text-[13px] font-semibold text-[var(--text-primary)]"
              >
                <span className="kr-unskew gap-1.5">
                  <GitHubBrandIcon className="h-4 w-4" />
                  <span>GitHub</span>
                </span>
              </a>
              <Link
                href="/install"
                onClick={() => setOpen(false)}
                className="kr-para kr-para-interactive flex-1 justify-center bg-[var(--accent)] py-2 text-[13px] font-semibold text-white"
              >
                <span className="kr-unskew gap-1.5">
                  <KubaiIcon name="terminal" mode="line" size={14} />
                  <span>Run CLI</span>
                </span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
