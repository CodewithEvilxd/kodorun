"use client";

import { useEffect, useRef } from "react";

const BLUR_BANDS = [
  "kr-pblur-band-1",
  "kr-pblur-band-2",
  "kr-pblur-band-3",
  "kr-pblur-band-4",
  "kr-pblur-band-5",
  "kr-pblur-band-6",
] as const;

const clamp = (v: number, lo: number, hi: number) =>
  v < lo ? lo : v > hi ? hi : v;

const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp((x - edge0) / Math.max(1e-5, edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
};

/**
 * 6-band exponential CSS progressive bottom blur (no double-exposure haloing).
 * Ramps in smoothly as soon as user starts scrolling past top hero,
 * responds subtly to scroll activity without breaking backdrop-filter compositing,
 * and fades out cleanly before reaching the bottom of SiteFooter.
 */
export function BottomScrollBlur() {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    let raf = 0;
    let lastY = window.scrollY;
    let lastTs = performance.now();
    let smoothedVel = 0;
    let currentOpacity = 0;
    let settleTimer = 0;

    const applyFrame = (now: number) => {
      raf = 0;
      const doc = document.documentElement;
      const y = window.scrollY;
      const maxScroll = Math.max(0, doc.scrollHeight - window.innerHeight);

      if (maxScroll <= 120) {
        el.style.opacity = "0";
        return;
      }

      const dt = Math.max(8, now - lastTs);
      const dy = Math.abs(y - lastY);
      const instVel = clamp((dy / dt) * 16, 0, 48);
      lastY = y;
      lastTs = now;

      smoothedVel += (instVel - smoothedVel) * 0.22;
      if (smoothedVel < 0.08) smoothedVel = 0;

      // Appear smoothly as user scrolls past initial landing frame
      const enterFactor = smoothstep(10, 88, y);
      // Dissolve cleanly before reaching the footer bottom
      const distToBottom = Math.max(0, maxScroll - y);
      const exitFactor = smoothstep(20, 130, distToBottom);

      const targetOpacity = enterFactor * exitFactor;
      currentOpacity += (targetOpacity - currentOpacity) * 0.3;
      if (Math.abs(targetOpacity - currentOpacity) < 0.01) {
        currentOpacity = targetOpacity;
      }

      const velNorm = clamp(smoothedVel / 24, 0, 1);
      el.style.opacity = currentOpacity.toFixed(3);
      el.style.setProperty("--kr-pblur-vel", velNorm.toFixed(3));

      if (smoothedVel > 0.08 || Math.abs(targetOpacity - currentOpacity) > 0.01) {
        raf = window.requestAnimationFrame(applyFrame);
      }
    };

    const schedule = () => {
      if (!raf) raf = window.requestAnimationFrame(applyFrame);
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(() => {
        if (!raf && (smoothedVel > 0.01 || currentOpacity > 0)) {
          raf = window.requestAnimationFrame(applyFrame);
        }
      }, 90);
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.clearTimeout(settleTimer);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      data-scroll-blur
      className="kr-progressive-blur-bottom"
      style={{ opacity: 0 }}
    >
      {BLUR_BANDS.map((cls) => (
        <div key={cls} className={`kr-pblur-band ${cls}`} />
      ))}
      <div className="kr-pblur-mist" />
    </div>
  );
}
