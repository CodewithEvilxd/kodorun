import Link from "next/link";
import { INSTALL_METHODS, KODORUN_PRODUCT } from "@/data/kodorun";
import { InstallSection } from "@/components/sections/InstallSection";
import { KubaiIcon } from "@/lib/kubai";
import { createRouteMetadata } from "@/lib/seo";

export const metadata = createRouteMetadata({
  title: "Install",
  description:
    "Install KodoRun CLI, mobile/web Expo client, and optional self-hosted Bun relay servers.",
  path: "/install",
});

export default function InstallPage() {
  return (
    <div className="min-h-screen">
      <section className="relative overflow-hidden border-b border-[var(--divide)] pb-16 pt-28 sm:pb-24 sm:pt-32">
        <div className="pixel-grid pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto max-w-5xl px-4 sm:px-6">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.09em] text-[var(--accent)]">
            Setup Guide · {KODORUN_PRODUCT.name}
          </p>
          <h1 className="mt-3 font-display text-[2.25rem] font-semibold leading-[1.06] tracking-[-0.04em] sm:text-[3.25rem]">
            Pair your workstation in 30 seconds.
          </h1>
          <p className="mt-4 max-w-2xl text-[15.5px] leading-[1.7] text-[var(--text-secondary)]">
            Boot the bridge CLI with Node.js inside your repository, scan the pairing QR or 6-character code from the mobile or browser client, and work across encrypted local agents.
          </p>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {INSTALL_METHODS.map((item) => (
              <div
                key={item.id}
                className="kr-box-3d kr-box-3d-hover bg-[var(--panel-bg)] p-6"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-lg font-semibold text-[var(--text-primary)]">
                    {item.label}
                  </span>
                  <span className="kr-para bg-[var(--text-primary)] px-2.5 py-0.5 font-mono text-[10.5px] font-semibold text-[var(--page-bg)]">
                    <span className="kr-unskew">{item.tag}</span>
                  </span>
                </div>
                <pre className="mt-4 overflow-x-auto rounded-2xl border border-[var(--panel-border)] bg-[#0b0d12] p-3.5 font-mono text-[12px] text-[#e2e8f0]">
                  <code>{item.command}</code>
                </pre>
                <p className="mt-3 text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
                  {item.notes}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#apk-download"
              data-kubai-trigger
              className="kr-para kr-para-interactive bg-[var(--accent)] px-5 py-2.5 text-[13px] font-semibold text-white hover:brightness-110"
            >
              <span className="kr-unskew gap-2">
                <KubaiIcon name="smartphone" mode="line" size={16} color="#ffffff" trigger="parent" />
                <span>Download Android APK</span>
              </span>
            </a>
            <a
              href="#step-by-step"
              data-kubai-trigger
              className="kr-para kr-para-interactive bg-[var(--panel-bg)] px-4 py-2.5 text-[13px] font-semibold text-[var(--text-primary)]"
            >
              <span className="kr-unskew gap-2">
                <KubaiIcon name="check-check" mode="line" size={16} trigger="parent" />
                <span>How to Use Step-by-Step</span>
              </span>
            </a>
            <Link
              href="/docs"
              data-kubai-trigger
              className="kr-para kr-para-interactive bg-[var(--panel-bg)] px-4 py-2.5 text-[13px] font-semibold text-[var(--text-primary)]"
            >
              <span className="kr-unskew gap-2">
                <KubaiIcon name="layers" mode="line" size={16} trigger="parent" />
                <span>Read Architecture Docs</span>
              </span>
            </Link>
          </div>
        </div>
      </section>

      <InstallSection />
    </div>
  );
}
