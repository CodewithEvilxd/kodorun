import Link from "next/link";
import { ARCHITECTURE_NODES, KODORUN_PRODUCT, SUPPORTED_AGENTS } from "@/data/kodorun";
import { ArchitectureSection } from "@/components/sections/ArchitectureSection";
import { KubaiIcon } from "@/lib/kubai";
import { createRouteMetadata } from "@/lib/seo";

export const metadata = createRouteMetadata({
  title: "Architecture & Documentation",
  description:
    "Technical overview of KodoRun monorepo packages: app/, cli/, server/manager, server/proxy, and server/pty.",
  path: "/docs",
});

export default function DocsPage() {
  return (
    <div className="min-h-screen">
      <section className="relative border-b border-[var(--divide)] pb-16 pt-28 sm:pb-24 sm:pt-32">
        <div className="pixel-grid pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto max-w-5xl px-4 sm:px-6">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.09em] text-[var(--accent)]">
            Documentation · Monorepo Reference
          </p>
          <h1 className="mt-3 font-display text-[2.25rem] font-semibold leading-[1.06] tracking-[-0.04em] sm:text-[3.25rem]">
            How {KODORUN_PRODUCT.name} works under the hood.
          </h1>
          <p className="mt-4 max-w-2xl text-[15.5px] leading-[1.7] text-[var(--text-secondary)]">
            Organized as a unified monorepo spanning Expo client UI, Node.js bridge CLI, Bun relay servers, SQLite session control plane, and a native Rust terminal renderer.
          </p>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
            {ARCHITECTURE_NODES.map((node) => (
              <div
                key={node.id}
                id={node.id}
                className="kr-box-3d kr-box-3d-hover bg-[var(--panel-bg)] p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] font-semibold text-[var(--accent)]">
                    #{node.step} · {node.protocol}
                  </span>
                  <KubaiIcon name={node.kubaiIcon} mode="duotone" size={20} color="var(--accent)" />
                </div>
                <h2 className="mt-2 font-display text-lg font-semibold text-[var(--text-primary)]">
                  {node.label}
                </h2>
                <p className="mt-1 font-mono text-[11.5px] text-[var(--text-tertiary)]">
                  {node.runtime}
                </p>
                <p className="mt-3 text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
                  {node.summary}
                </p>
              </div>
            ))}

            <div className="kr-box-3d kr-box-3d-hover bg-[var(--panel-bg)] p-6">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-semibold text-[var(--emerald)]">
                  AI Integration Layer
                </span>
                <KubaiIcon name="bot" mode="duotone" size={20} color="var(--emerald)" />
              </div>
              <h2 className="mt-2 font-display text-lg font-semibold text-[var(--text-primary)]">
                Supported Local Agents ({SUPPORTED_AGENTS.length})
              </h2>
              <ul className="mt-3 grid grid-cols-2 gap-2 font-mono text-[12px] text-[var(--text-secondary)]">
                {SUPPORTED_AGENTS.map((a) => (
                  <li key={a.id} className="rounded-lg bg-[var(--page-bg)] px-2.5 py-1.5">
                    {a.name}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3.5">
            <Link
              href="/install"
              className="kr-para kr-para-interactive bg-[var(--accent)] px-5 py-2.5 text-[13px] font-semibold text-white"
            >
              <span className="kr-unskew">Get Install Commands</span>
            </Link>
            <Link
              href="/privacy"
              className="kr-para kr-para-interactive bg-[var(--panel-bg)] px-5 py-2.5 text-[13px] font-semibold text-[var(--text-primary)]"
            >
              <span className="kr-unskew">V2 E2EE Security Model</span>
            </Link>
          </div>
        </div>
      </section>

      <ArchitectureSection />
    </div>
  );
}
