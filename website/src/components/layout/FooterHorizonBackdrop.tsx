"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useIsDarkTheme } from "./ScrollBackdropLayer";

export function FooterHorizonBackdrop() {
  const isDark = useIsDarkTheme();
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const track = trackRef.current;
    if (!wrap || !track) return;

    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(track, { xPercent: 0, yPercent: 0, scale: 1.05 });
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      gsap.fromTo(
        track,
        { xPercent: -4.0, yPercent: 3.5, scale: 1.07 },
        {
          xPercent: 4.0,
          yPercent: -3.5,
          scale: 1.14,
          ease: "none",
          scrollTrigger: {
            trigger: wrap,
            start: "top bottom",
            end: "bottom bottom",
            scrub: 0.65,
            invalidateOnRefresh: true,
          },
        }
      );
    }, wrapRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      style={{
        maskImage:
          "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.75) 14%, rgba(0,0,0,1) 30%, rgba(0,0,0,1) 100%)",
        WebkitMaskImage:
          "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.75) 14%, rgba(0,0,0,1) 30%, rgba(0,0,0,1) 100%)",
      }}
    >
      <div
        ref={trackRef}
        data-footer-horizon="active"
        className="absolute -inset-x-[6%] -inset-y-[6%] h-[112%] w-[112%] will-change-transform"
      >
        <Image
          src="/images/kodorun-footer-bg.jpg"
          alt=""
          fill
          sizes="120vw"
          className={`object-cover object-center transition-opacity duration-500 ${
            isDark ? "opacity-[0.86]" : "opacity-[0.76]"
          }`}
        />
      </div>

      {/* Seamless organic fade from page canvas at top, leaving artwork clearly visible below */}
      <div
        className="absolute inset-0 transition-opacity duration-500"
        style={{
          background: isDark
            ? "linear-gradient(to bottom, rgba(11,11,14,1) 0%, rgba(11,11,14,0.46) 24%, rgba(11,11,14,0.52) 72%, rgba(11,11,14,0.72) 100%)"
            : "linear-gradient(to bottom, rgba(245,244,242,1) 0%, rgba(245,244,242,0.78) 26%, rgba(245,244,242,0.82) 74%, rgba(245,244,242,0.92) 100%)",
        }}
      />
    </div>
  );
}
