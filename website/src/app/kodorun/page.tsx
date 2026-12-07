import { ScrollBackdropLayer } from "@/components/layout/ScrollBackdropLayer";
import { ScrollRail } from "@/components/layout/ScrollRail";
import { HeroSection } from "@/components/hero/HeroSection";
import { ProviderStrip } from "@/components/sections/ProviderStrip";
import { WorkflowShowcase } from "@/components/sections/WorkflowShowcase";
import { ArchitectureSection } from "@/components/sections/ArchitectureSection";
import { BentoShowcase } from "@/components/sections/BentoShowcase";
import { InstallSection } from "@/components/sections/InstallSection";
import { FaqSection } from "@/components/sections/FaqSection";
import { ClosingCTA } from "@/components/sections/ClosingCTA";
import { createRouteMetadata } from "@/lib/seo";

export const metadata = createRouteMetadata({
  title: "KodoRun — Remote AI Coding Bridge & 24fps Rust PTY",
  description:
    "Control Claude Code, Codex, Cursor, Gemini CLI, and Antigravity running on your computer over XChaCha20 V2 E2EE with a 24fps Rust PTY.",
  path: "/kodorun",
});

export default function KodoRunPage() {
  return (
    <>
      <ScrollRail />
      <div id="overview" className="relative overflow-hidden bg-[var(--page-bg)]">
        <ScrollBackdropLayer />
        <div className="relative z-10">
          <HeroSection />
        </div>
      </div>
      <ProviderStrip />
      <WorkflowShowcase />
      <ArchitectureSection />
      <BentoShowcase />
      <InstallSection />
      <FaqSection />
      <ClosingCTA />
    </>
  );
}
