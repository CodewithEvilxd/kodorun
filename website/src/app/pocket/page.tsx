import { GlissePocketDemo } from "@/components/pocket/GlissePocketDemo";
import { PocketArchitecture } from "@/components/pocket/PocketArchitecture";
import { PocketBentoShowcase } from "@/components/pocket/PocketBentoShowcase";
import { PocketClosingCTA } from "@/components/pocket/PocketClosingCTA";
import { PocketFaqSection } from "@/components/pocket/PocketFaqSection";
import { PocketHeroStage } from "@/components/pocket/PocketHeroStage";
import { PocketProviderStrip } from "@/components/pocket/PocketProviderStrip";
import { PocketReleaseAndCaptures } from "@/components/pocket/PocketReleaseAndCaptures";
import { PocketScreenShowcase } from "@/components/pocket/PocketScreenShowcase";
import { PocketScrollRail } from "@/components/pocket/PocketScrollRail";
import { PocketStormBackdrop } from "@/components/pocket/PocketStormBackdrop";
import { PocketWorkflowShowcase } from "@/components/pocket/PocketWorkflowShowcase";
import { createRouteMetadata } from "@/lib/seo";
import { TrazoCrayonUnderline } from "@/lib/trazo";

export const metadata = createRouteMetadata({
  title: "KodoPocket — Standalone Multi-Agent On-Device Android App",
  description:
    "Architecture, Ubuntu 24.04 proot internals, OpenCode v1.19.4 :4096 SSE bridge, PhoneBridge MCP :4097, Multi-Account OAuth Vault (ChatGPT Go/Plus/Pro, Gemini, Antigravity, Claude, Copilot), and Apple iOS 26 Glisse Liquid Glass UI.",
  path: "/pocket",
});

export default function KodoPocketPage() {
  return (
    <div className="relative z-10 overflow-x-clip">
      <PocketScrollRail />

      {/* Exclusive Tornado Vortex + Forked Thunderbolt Hero Backdrop for /pocket (KodoRun keeps Cloud sky) */}
      <div id="overview" className="relative overflow-hidden bg-[var(--page-bg)]">
        <PocketStormBackdrop />
        <div className="relative z-10">
          <PocketHeroStage />
        </div>
      </div>

      {/* 6-Engine Flagship Auth Strip & Vault Schema + Account Rotation Demo */}
      <PocketProviderStrip />

      {/* Alternating Chapters: PRoot Linux & ServerService / PhoneBridge :4097 + Live Cold Boot Simulator */}
      <PocketWorkflowShowcase />

      {/* Drafting-Grid Interactive 5-Layer Android <-> PRoot System Blueprint with Live Data Pulses */}
      <PocketArchitecture />

      {/* Warm Amber Bento Grid: Adaptive Glisse Themes, Vault, /proc, ToolCallFix, Dual Target */}
      <PocketBentoShowcase />

      {/* Live Apple iOS 26 Glisse Liquid Glass Simulator */}
      <section id="glisse-ui" className="scroll-mt-24 relative py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <span className="kr-para bg-[var(--accent-soft)] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--accent)]">
                <span className="kr-unskew">GlisseGlass.kt · Interactive Surface Language</span>
              </span>
              <h2 className="mt-4 font-display text-[2.1rem] font-bold leading-[1.08] tracking-[-0.04em] text-[var(--text-primary)] sm:text-[2.75rem]">
                Built with Apple iOS 26{" "}
                <span className="relative inline-block tone-2">
                  Glisse Liquid Glass.
                  <TrazoCrayonUnderline color="#0055ff" variant="swoosh" className="-bottom-1" />
                </span>
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                Frosted surfaces (78% alpha), directional white specular rim hairlines, spring pill docks, and Obsidian Dark / Paper Light tokens rendered natively in Jetpack Compose. Test the interactive controls below.
              </p>
            </div>
            <span className="kr-keycap">
              <span>Obsidian #0A0B0E / Paper #F2F2F7</span>
            </span>
          </div>

          <div className="kr-box-3d bg-[var(--panel-bg)] p-2">
            <GlissePocketDemo />
          </div>
        </div>
      </section>

      {/* Studio-Retouched 8-Screen Interactive Showcase + Kotlin Architecture Annotations */}
      <PocketScreenShowcase />

      {/* Dedicated Signed Release APK v1.1.0 Vault & Sideload Guide */}
      <PocketReleaseAndCaptures />

      {/* FAQ Accordion */}
      <PocketFaqSection />

      {/* Horizon Closing CTA */}
      <PocketClosingCTA />
    </div>
  );
}
