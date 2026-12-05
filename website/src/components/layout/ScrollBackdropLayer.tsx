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
  if (typeof document === "undefined") return false;
  return document.documentElement.classList.contains("dark");
}

export function useIsDarkTheme() {
  return useSyncExternalStore(subscribeToTheme, getIsDarkTheme, () => false);
}

/**
 * Interactive cursor-reactive Zephium sky and volumetric cloud stage scoped
 * strictly to the Hero wrapper (`#overview`), with theme-synchronized Day/Night
 * lighting, halftone develop & scroll melt, and editorial legibility scrim.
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
      {/* Zephium WebGL volumetric cloud canvas with live pointer wake & lean */}
      <ZephiumCloudsCanvas isDark={isDark} />

      {/* Atmospheric depth glow — subtle translucent sunlight shimmer without washing clouds */}
      <div
        ref={mistLayerRef}
        data-scroll-mist="active"
        className="absolute -inset-x-[10%] top-[-6%] h-[112%] w-[120%] will-change-transform"
        style={{
          background: isDark
            ? "radial-gradient(54% 46% at 78% 28%, rgba(79, 70, 229, 0.16) 0%, rgba(14, 165, 233, 0.08) 44%, transparent 76%)"
            : "radial-gradient(54% 46% at 78% 28%, rgba(255, 250, 238, 0.24) 0%, rgba(186, 230, 253, 0.10) 44%, transparent 76%)",
        }}
      />

      {/* Feathered editorial legibility scrim preserving vivid blue sky & cumulus depth + seamless bottom melt */}
      <div
        className="absolute inset-0 transition-opacity duration-500"
        style={{
          background: isDark
            ? "radial-gradient(58% 76% at 24% 40%, rgba(6,10,20,0.62) 0%, rgba(8,12,24,0.28) 54%, transparent 90%), linear-gradient(to bottom, rgba(6,10,20,0.22) 0%, transparent 26%, transparent 72%, rgba(11,11,14,0.92) 93%, #0b0b0e 100%)"
            : "radial-gradient(58% 76% at 24% 40%, rgba(246,248,252,0.62) 0%, rgba(246,248,252,0.26) 54%, transparent 90%), linear-gradient(to bottom, rgba(245,244,242,0.16) 0%, transparent 24%, transparent 72%, rgba(245,244,242,0.92) 93%, #f5f4f2 100%)",
        }}
      />
    </div>
  );
}
