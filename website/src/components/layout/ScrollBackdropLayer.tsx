"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ZephiumCloudsCanvas } from "./ZephiumCloudsCanvas";

function subscribeToTheme(onStoreChange: () => void) {
  if (typeof document === "undefined") return () => {};
  const observer = new MutationObserver(onStoreChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  return () => observer.disconnect();
}

function getIsDarkTheme() {
  if (typeof document === "undefined") return true;
  return document.documentElement.classList.contains("dark");
}

export function useIsDarkTheme() {
  return useSyncExternalStore(subscribeToTheme, getIsDarkTheme, () => true);
}

/**
 * Interactive cursor-reactive Zephium sky and volumetric cloud stage scoped
 * strictly to the Hero wrapper (`#overview`), with CSS-first theme scrims
 * preventing any initial hydration day/night flash.
 */
export function ScrollBackdropLayer() {
  const isDark = useIsDarkTheme();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const mistLayerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const rootEl = rootRef.current;
    const mistEl = mistLayerRef.current;
    if (!rootEl || !mistEl) return;

    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.fromTo(
        mistEl,
        { xPercent: 3.5, yPercent: -1.5, opacity: 1 },
        {
          xPercent: -4.5,
          yPercent: 5.5,
          opacity: 0.35,
          ease: "none",
          scrollTrigger: {
            trigger: rootEl,
            start: "top top",
            end: "bottom top",
            scrub: 0.65,
            invalidateOnRefresh: true,
          },
        }
      );
    }, rootRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
      style={{
        maskImage:
          "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.97) 72%, rgba(0,0,0,0) 100%)",
        WebkitMaskImage:
          "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.97) 72%, rgba(0,0,0,0) 100%)",
      }}
    >
      {/* Fixed-buffer Zephium WebGL volumetric cloud canvas */}
      <ZephiumCloudsCanvas isDark={isDark} />

      {/* Atmospheric depth glow (CSS theme-matched at byte 0, zero flash) */}
      <div
        ref={mistLayerRef}
        data-scroll-mist="active"
        className="absolute -inset-x-[10%] top-[-6%] h-[112%] w-[120%] will-change-transform"
      >
        <div
          className="hidden h-full w-full dark:block"
          style={{
            background:
              "radial-gradient(54% 46% at 78% 28%, rgba(79, 70, 229, 0.20) 0%, rgba(10, 132, 255, 0.10) 44%, transparent 76%)",
          }}
        />
        <div
          className="block h-full w-full dark:hidden"
          style={{
            background:
              "radial-gradient(54% 46% at 78% 28%, rgba(255, 250, 238, 0.28) 0%, rgba(186, 230, 253, 0.14) 44%, transparent 76%)",
          }}
        />
      </div>

      {/* Calibrated editorial legibility scrim + seamless bottom melt */}
      <div
        className="hidden absolute inset-0 dark:block"
        style={{
          background:
            "radial-gradient(62% 78% at 24% 40%, rgba(7,10,18,0.72) 0%, rgba(8,12,24,0.34) 56%, transparent 92%), linear-gradient(to bottom, rgba(7,10,18,0.28) 0%, transparent 26%, transparent 70%, rgba(11,11,14,0.94) 92%, #0b0b0e 100%)",
        }}
      />
      <div
        className="block absolute inset-0 dark:hidden"
        style={{
          background:
            "radial-gradient(62% 78% at 24% 40%, rgba(246,248,252,0.72) 0%, rgba(246,248,252,0.34) 56%, transparent 92%), linear-gradient(to bottom, rgba(245,244,242,0.22) 0%, transparent 24%, transparent 70%, rgba(245,244,242,0.94) 92%, #f5f4f2 100%)",
        }}
      />
    </div>
  );
}
