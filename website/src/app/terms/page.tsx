import Link from "next/link";
import { KubaiIcon } from "@/lib/kubai";
import { KODORUN_PRODUCT } from "@/data/kodorun";
import { createRouteMetadata } from "@/lib/seo";

export const metadata = createRouteMetadata({
  title: "Terms of Service",
  description:
    "MIT open-source terms and local execution guarantees for the KodoRun mobile IDE, CLI bridge, and relay servers.",
  path: "/terms",
});

export default function TermsPage() {
  const sections = [
    {
      title: "MIT Open-Source Software",
      body: "KodoRun is distributed under the MIT License without warranties. You can inspect, audit, modify, and self-host app/, cli/, server/manager, server/proxy, and server/pty.",
      icon: "code" as const,
    },
    {
      title: "Local Execution Responsibility",
      body: "All file edits, shell commands, AI agent runs, Git operations, and port forwards execute locally on your workstation under your OS user permissions.",
      icon: "terminal" as const,
    },
    {
      title: "Zero-Knowledge Relay Transport",
      body: "Public and self-hosted relays forward authenticated XChaCha20-Poly1305 encrypted packets paired by short-lived session tickets and never retain repository source code.",
      icon: "lock-keyhole" as const,
    },
    {
      title: "Third-Party AI Providers",
      body: "Claude Code, Codex, OpenCode, Cursor, Gemini CLI, and Antigravity run locally under their respective provider accounts, API keys, and usage terms.",
      icon: "bot" as const,
    },
  ];

  return (
    <section className="relative min-h-[75vh] pb-16 pt-28 sm:pb-24 sm:pt-32">
      <div className="pixel-grid pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="relative mx-auto max-w-4xl px-4 sm:px-6">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.09em] text-[var(--accent)]">
          Terms of Service · {KODORUN_PRODUCT.name}
        </p>
        <h1 className="mt-3 font-display text-[2.25rem] font-semibold leading-[1.06] tracking-[-0.04em] sm:text-[3.1rem]">
          Open source. Local control.
        </h1>
        <p className="mt-4 text-[15.5px] leading-[1.7] text-[var(--text-secondary)]">
          By installing the KodoRun mobile client, Android APK, or running {KODORUN_PRODUCT.cliCommand}, you run an open-source client-to-workstation bridge licensed under MIT.
        </p>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2">
          {sections.map((item) => (
            <div
              key={item.title}
              data-kubai-trigger
              className="kr-box-3d kr-box-3d-hover bg-[var(--panel-bg)] p-6"
            >
              <KubaiIcon name={item.icon} mode="duotone" size={24} color="var(--accent)" trigger="parent" />
              <h2 className="mt-4 font-display text-lg font-semibold text-[var(--text-primary)]">
                {item.title}
              </h2>
              <p className="mt-2 text-[14px] leading-relaxed text-[var(--text-secondary)]">
                {item.body}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-3">
          <Link
            href="/privacy"
            className="kr-para kr-para-interactive bg-[var(--panel-bg)] px-5 py-2.5 text-[13px] font-semibold text-[var(--text-primary)]"
          >
            <span className="kr-unskew">Privacy &amp; Cryptography</span>
          </Link>
          <Link
            href="/install"
            className="kr-para kr-para-interactive bg-[var(--accent)] px-5 py-2.5 text-[13px] font-semibold text-white"
          >
            <span className="kr-unskew">Download APK &amp; Install CLI</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
