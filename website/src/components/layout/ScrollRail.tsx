"use client";

import { useEffect, useState } from "react";

const SECTIONS = [
  { id: "overview", label: "Overview" },
  { id: "providers", label: "Agents" },
  { id: "workflow", label: "Workflow" },
  { id: "architecture", label: "V2 E2EE" },
  { id: "features", label: "Capabilities" },
  { id: "quickstart", label: "Install" },
  { id: "faq", label: "FAQ" },
] as const;

export function ScrollRail() {
  const [activeId, setActiveId] = useState<string>(SECTIONS[0].id);

  useEffect(() => {
    const targets = SECTIONS.map(({ id }) => document.getElementById(id)).filter(
      (el): el is HTMLElement => el !== null
    );
    if (targets.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => {
            const center = window.innerHeight * 0.32;
            return (
              Math.abs(a.boundingClientRect.top - center) -
              Math.abs(b.boundingClientRect.top - center)
            );
          });
        const nextId = visible[0]?.target.id;
        if (nextId) setActiveId(nextId);
      },
      {
        rootMargin: "-16% 0px -60% 0px",
        threshold: [0, 0.15, 0.45],
      }
    );

    for (const el of targets) observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const jumpTo = (id: string, event: React.MouseEvent<HTMLAnchorElement>) => {
    const el = document.getElementById(id);
    if (!el) return;
    event.preventDefault();
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    setActiveId(id);
  };

  return (
    <nav
      aria-label="Page sections"
      className="fixed right-4 top-1/2 z-30 hidden -translate-y-1/2 [@media(min-width:1360px)]:block"
    >
      <ol className="flex flex-col items-end">
        {SECTIONS.map(({ id, label }) => {
          const active = activeId === id;
          return (
            <li key={id}>
              <a
                href={`#${id}`}
                onClick={(event) => jumpTo(id, event)}
                aria-current={active ? "location" : undefined}
                className="group flex h-5 items-center justify-end gap-2.5 focus-visible:outline-none"
              >
                <span className="pointer-events-none translate-x-1 whitespace-nowrap rounded-md border border-[var(--panel-border)] bg-[var(--page-bg)]/95 px-2 py-0.5 font-mono text-[10.5px] font-medium text-[var(--text-secondary)] opacity-0 shadow-xs backdrop-blur-xs transition-all duration-150 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100">
                  {label}
                </span>
                <span
                  aria-hidden="true"
                  className={`block h-[2px] rounded-full transition-all duration-200 ${
                    active
                      ? "w-7 bg-[var(--accent)]"
                      : "w-3.5 bg-[var(--text-tertiary)]/55 group-hover:w-5 group-hover:bg-[var(--text-secondary)]"
                  }`}
                />
                <span className="sr-only">{label}</span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
