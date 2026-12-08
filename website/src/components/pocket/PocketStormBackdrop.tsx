"use client";

import { useIsDarkTheme } from "@/components/layout/ScrollBackdropLayer";
import { PocketStormCanvas } from "@/components/pocket/PocketStormCanvas";

/**
 * Severe Meteorological Supercell Tornado + Volumetric Lightning Backdrop for /pocket.
 * Leaves /kodorun's calm Zephium Clouds sky untouched.
 */
export function PocketStormBackdrop() {
  const isDark = useIsDarkTheme();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
      style={{
        maskImage:
          "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.97) 78%, rgba(0,0,0,0) 100%)",
        WebkitMaskImage:
          "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.97) 78%, rgba(0,0,0,0) 100%)",
      }}
    >
      <PocketStormCanvas isDark={isDark} />

      {/* Left editorial readability protection while keeping storm & hail-green funnel alive on right */}
      <div
        className="pointer-events-none absolute inset-0 z-10 hidden dark:block"
        style={{
          background:
            "linear-gradient(90deg, rgba(4, 7, 16, 0.74) 0%, rgba(4, 7, 16, 0.36) 40%, rgba(4, 7, 16, 0.04) 78%, transparent 100%), linear-gradient(to bottom, transparent 74%, rgba(11, 11, 14, 0.92) 94%, #0b0b0e 100%)",
        }}
      />
      <div
        className="pointer-events-none absolute inset-0 z-10 block dark:hidden"
        style={{
          background:
            "linear-gradient(90deg, rgba(245, 244, 242, 0.80) 0%, rgba(245, 244, 242, 0.48) 38%, rgba(245, 244, 242, 0.06) 72%, transparent 100%), linear-gradient(to bottom, transparent 74%, rgba(245, 244, 242, 0.92) 94%, #f5f4f2 100%)",
        }}
      />
    </div>
  );
}
