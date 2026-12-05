"use client";

import { useSyncExternalStore } from "react";
import { KubaiIcon } from "@/lib/kubai";

const subscribeTheme = (callback: () => void) => {
  if (typeof window === "undefined") return () => {};
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  return () => observer.disconnect();
};

const getDarkSnapshot = () =>
  typeof document !== "undefined" ? document.documentElement.classList.contains("dark") : true;

const getDarkServerSnapshot = () => true;

const emptySubscribe = () => () => {};

export function ThemeToggle() {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const dark = useSyncExternalStore(subscribeTheme, getDarkSnapshot, getDarkServerSnapshot);

  const toggleTheme = () => {
    const nextDark = !dark;
    const root = document.documentElement;
    if (nextDark) {
      root.classList.add("dark");
      localStorage.setItem("kodorun-theme", "dark");
    } else {
      root.classList.remove("dark");
      localStorage.setItem("kodorun-theme", "light");
    }
  };

  return (
    <button
      type="button"
      onClick={toggleTheme}
      data-kubai-trigger
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      title={dark ? "Light theme (Warm Paper)" : "Dark theme (Obsidian)"}
      className="kr-para kr-para-interactive inline-flex h-9 w-9 justify-center bg-[var(--panel-bg)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
    >
      <span className="kr-unskew">
        {mounted ? (
          <KubaiIcon
            name={dark ? "sun" : "moon"}
            mode="line"
            variant="line-duo"
            size={17}
            trigger="parent"
          />
        ) : (
          <span className="h-4 w-4 rounded-sm bg-[var(--text-tertiary)]/30" />
        )}
      </span>
    </button>
  );
}
