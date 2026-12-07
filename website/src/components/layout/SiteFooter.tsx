import Link from "next/link";
import { FooterHorizonBackdrop } from "./FooterHorizonBackdrop";
import { KODORUN_PRODUCT } from "@/data/kodorun";
import { TrazoCheeringCat, TrazoHuggingCats } from "@/lib/trazo";
import { GitHubBrandIcon, KodoRunLogoMark } from "@/components/icons/BrandMarks";
import { MochiGithub } from "@/components/icons/MochiIcons";
import { KubaiIcon } from "@/lib/kubai";

export function SiteFooter() {
  return (
    <footer className="relative z-10 overflow-hidden bg-[var(--page-bg)]">
      <FooterHorizonBackdrop />
      <div className="relative z-10 mx-auto max-w-6xl px-4 pb-12 pt-16 sm:px-6 sm:pt-20 lg:pb-16 lg:pt-24">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link href="/" className="group inline-flex items-center gap-2.5">
              <KodoRunLogoMark className="h-10 w-10 shrink-0 transition-transform duration-200 group-hover:scale-105" />
              <span className="font-display text-lg font-bold tracking-[-0.03em] text-[var(--text-primary)]">
                {KODORUN_PRODUCT.name}
              </span>
            </Link>

            <p className="mt-4 max-w-sm text-[14px] leading-relaxed text-[var(--text-primary)]/85">
              {KODORUN_PRODUCT.tagline} Open-source mobile IDE and encrypted remote development
              bridge across iOS, Android, Web, and native Desktop workstations.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <span className="kr-para bg-[var(--panel-bg)] px-3 py-1 font-mono text-[11px] font-semibold text-[var(--text-primary)]">
                <span className="kr-unskew gap-1.5">
                  <KubaiIcon name="shield-check" mode="line" size={14} color="var(--emerald)" />
                  <span>XChaCha20 V2 E2EE</span>
                </span>
              </span>
              <span className="kr-para bg-[var(--panel-bg)] px-3 py-1 font-mono text-[11px] font-semibold text-[var(--text-primary)]">
                <span className="kr-unskew gap-1.5">
                  <KubaiIcon name="globe" mode="line" size={14} color="var(--accent)" />
                  <span>22 Languages</span>
                </span>
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            <div>
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-primary)]/70">
                Platform
              </h3>
              <ul className="mt-3 space-y-2.5 text-[14px] font-medium text-[var(--text-primary)]/90">
                <li>
                  <Link href="/kodorun" className="hover:text-[var(--text-primary)]">
                    KodoRun (PC Bridge)
                  </Link>
                </li>
                <li>
                  <Link href="/kodorun#workflow" className="hover:text-[var(--text-primary)]">
                    Workflow &amp; PTY
                  </Link>
                </li>
                <li>
                  <Link href="/kodorun#architecture" className="hover:text-[var(--text-primary)]">
                    V2 E2EE Cutaway
                  </Link>
                </li>
                <li>
                  <Link href="/kodorun#features" className="hover:text-[var(--text-primary)]">
                    Capabilities
                  </Link>
                </li>
                <li>
                  <Link href="/install#apk-download" className="hover:text-[var(--text-primary)]">
                    Download Android APK
                  </Link>
                </li>
                <li>
                  <Link href="/pocket" className="whitespace-nowrap hover:text-[var(--text-primary)]">
                    KodoPocket APK
                  </Link>
                </li>
                <li>
                  <Link href="/install#step-by-step" className="hover:text-[var(--text-primary)]">
                    How to Use Guide
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-primary)]/70">
                Documentation
              </h3>
              <ul className="mt-3 space-y-2.5 text-[14px] font-medium text-[var(--text-primary)]/90">
                <li>
                  <Link href="/docs" className="hover:text-[var(--text-primary)]">
                    Architecture Docs
                  </Link>
                </li>
                <li>
                  <Link href="/docs#pty" className="hover:text-[var(--text-primary)]">
                    Rust PTY Spec
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="hover:text-[var(--text-primary)]">
                    Zero-Knowledge Security
                  </Link>
                </li>
                <li>
                  <a
                    href={KODORUN_PRODUCT.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-[var(--text-primary)]"
                  >
                    <MochiGithub size={16} />
                    <span>Repository</span>
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-primary)]/70">
                Runtimes
              </h3>
              <ul className="mt-3 space-y-2.5 font-mono text-[12.5px] font-medium text-[var(--text-primary)]/88">
                <li>app/ · Expo RN</li>
                <li>standalone/ · Kotlin</li>
                <li>cli/ · kodorun-cli</li>
                <li>server/pty · Rust</li>
                <li>server/proxy · Bun</li>
                <li>server/manager · SQLite</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[var(--text-primary)]/15 pt-6 text-[12.5px] font-medium text-[var(--text-primary)]/80 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span className="inline-flex cursor-pointer items-center">
              <TrazoHuggingCats size={40} rotate={-4} title="KodoRun Open Source Pair" />
            </span>
            <p>MIT Licensed · Built local-first for developers coding everywhere.</p>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="hover:text-[var(--text-secondary)]">
              Privacy &amp; Cryptography
            </Link>
            <Link href="/terms" className="hover:text-[var(--text-secondary)]">
              Terms
            </Link>
            <a
              href={KODORUN_PRODUCT.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-[var(--text-secondary)]"
            >
              <GitHubBrandIcon className="h-3.5 w-3.5" />
              <span>codewithevilxd/kodorun</span>
            </a>
            <span className="hidden cursor-pointer items-center sm:inline-flex">
              <TrazoCheeringCat size={38} rotate={6} title="KodoRun Companion Sticker" />
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
