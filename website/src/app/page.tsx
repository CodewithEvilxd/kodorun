import { HeroSection } from "@/components/hero/HeroSection";
import { ScrollBackdropLayer } from "@/components/layout/ScrollBackdropLayer";
import { ScrollRail } from "@/components/layout/ScrollRail";
import { ProviderStrip } from "@/components/sections/ProviderStrip";
import { WorkflowShowcase } from "@/components/sections/WorkflowShowcase";
import { ArchitectureSection } from "@/components/sections/ArchitectureSection";
import { BentoShowcase } from "@/components/sections/BentoShowcase";
import { InstallSection } from "@/components/sections/InstallSection";
import { FaqSection } from "@/components/sections/FaqSection";
import { ClosingCTA } from "@/components/sections/ClosingCTA";

export default function HomePage() {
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
