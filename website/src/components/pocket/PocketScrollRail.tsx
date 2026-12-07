"use client";

import { useEffect, useState } from "react";

const POCKET_SECTIONS = [
  { id: "overview", label: "Overview" },
  { id: "auth-vault", label: "AI Vault" },
  { id: "sandbox", label: "PRoot Linux" },
  { id: "architecture", label: "Architecture" },
  { id: "features", label: "Capabilities" },
  { id: "glisse-ui", label: "Glisse UI" },
  { id: "screens", label: "Screens" },
  { id: "release-apk", label: "APK v1.1" },
  { id: "faq", label: "FAQ" },
] as const;

export function PocketScrollRail() {
  const [activeId, setActiveId] = useState<string>("overview");

  useEffect(() => {
    const updateActive = () => {
      const y = window.scrollY + 180;
      let current = "overview";
      for (const sec of POCKET_SECTIONS) {
        const el = document.getElementById(sec.id);
        if (!el) continue;
        const top = el.getBoundingClientRect().top + window.scrollY;
        if (top <= y) current = sec.id;
      }
      setActiveId(current);
    };
    updateActive();
    window.addEventListener("scroll", updateActive, { passive: true });
    return () => window.removeEventListener("scroll", updateActive);
  }, []);

  return (
    <aside
      aria-label="Section progress navigation"
      className="pointer-events-none fixed right-3 top-1/2 z-30 hidden -translate-y-1/2 2xl:block"
    >
      <div className="pointer-events-auto flex flex-col items-end gap-2 py-2">
        {POCKET_SECTIONS.map((sec) => {
          const isActive = sec.id === activeId;
          return (
            <a
              key={sec.id}
              href={`#${sec.id}`}
              className="group flex items-center gap-2 py-0.5 text-right"
            >
              <span
                className={`rounded border border-[var(--panel-border)] bg-[var(--panel-bg)]/90 px-1.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.08em] backdrop-blur-md transition-opacity ${
                  isActive
                    ? "font-bold text-[var(--accent)] opacity-0 group-hover:opacity-100"
                    : "text-[var(--text-tertiary)] opacity-0 group-hover:opacity-100"
                }`}
              >
                {sec.label}
              </span>
              <span
                className={`block rounded-full transition-all ${
                  isActive
                    ? "h-5 w-1.5 bg-[var(--accent)] shadow-[0_0_8px_var(--accent)]"
                    : "h-1.5 w-1.5 bg-[var(--text-tertiary)]/55 group-hover:bg-[var(--text-primary)]"
                }`}
              />
            </a>
          );
        })}
      </div>
    </aside>
  );
}
