import Link from "next/link";
import { KubaiIcon } from "@/lib/kubai";
import { KODORUN_PRODUCT } from "@/data/kodorun";
import { createRouteMetadata } from "@/lib/seo";

export const metadata = createRouteMetadata({
  title: "Privacy & Zero-Knowledge Security",
  description:
    "XChaCha20 V2 End-to-End Encryption guarantees for KodoRun CLI, mobile app, and relay infrastructure.",
  path: "/privacy",
});

export default function PrivacyPage() {
  const pillars = [
    {
      title: "Client-Generated Keypairs",
      body: "Session identity and X25519 curve keys are created on your workstation and phone. No private key material is ever uploaded to the public Railway relay or Manager SQLite databases.",
      icon: "lock-keyhole" as const,
    },
    {
      title: "Blind WebSocket Relay",
      body: "The Bun proxy forwards opaque XChaCha20-Poly1305 frames paired by ephemeral WebSocket tickets. It cannot inspect source files, prompts, AI tokens, PTY output, or forwarded localhost traffic.",
      icon: "shield-check" as const,
    },
    {
      title: "Zero Cloud Repository Mirror",
      body: "Your source code stays strictly on your own disk. File reads, grep queries, Git commits, and builds execute inside cli/ on your workstation.",
      icon: "laptop" as const,
    },
    {
      title: "Self-Host Under MIT",
      body: "Teams and enterprises can run server/manager and server/proxy internally behind private firewalls and configure KODORUN_GATEWAY directly.",
      icon: "server" as const,
    },
  ];

  return (
    <section className="relative min-h-[75vh] pb-16 pt-28 sm:pb-24 sm:pt-32">
      <div className="pixel-grid pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="relative mx-auto max-w-4xl px-4 sm:px-6">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.09em] text-[var(--emerald)]">
          Cryptography &amp; Privacy · {KODORUN_PRODUCT.name}
        </p>
        <h1 className="mt-3 font-display text-[2.25rem] font-semibold leading-[1.06] tracking-[-0.04em] sm:text-[3.1rem]">
          Zero-knowledge by construction.
        </h1>
        <p className="mt-4 text-[15.5px] leading-[1.7] text-[var(--text-secondary)]">
          Remote coding shouldn’t require uploading repositories or SSH keys to third-party servers. KodoRun’s V2 E2EE bridge authenticates and seals every packet end to end with libsodium.
        </p>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2">
          {pillars.map((item) => (
            <div
              key={item.title}
              data-kubai-trigger
              className="kr-box-3d kr-box-3d-hover bg-[var(--panel-bg)] p-6"
            >
              <KubaiIcon name={item.icon} mode="duotone" size={24} color="var(--emerald)" trigger="parent" />
              <h2 className="mt-4 font-display text-lg font-semibold text-[var(--text-primary)]">
                {item.title}
              </h2>
              <p className="mt-2 text-[14px] leading-relaxed text-[var(--text-secondary)]">
                {item.body}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-10">
          <Link
            href="/"
            className="kr-para kr-para-interactive bg-[var(--panel-bg)] px-5 py-2.5 text-[13px] font-semibold text-[var(--text-primary)]"
          >
            <span className="kr-unskew">Back to KodoRun Home</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
