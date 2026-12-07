"use client";

import { useState } from "react";
import { TrazoSpeechBubble, TrazoTape } from "@/lib/trazo";

const POCKET_FAQS = [
  {
    q: "Does KodoPocket require root access or Termux installed beforehand?",
    a: "No. Everything runs inside KodoPocket's own private Android app sandbox using bundled jniLibs (libproot.so, libproot-loader.so, libtalloc.so.2). No bootloader unlock, no Magisk, and no manual proot-distro commands required.",
  },
  {
    q: "Why does the signed APK use targetSdk = 28 while running on Android 14 / 15 / 16?",
    a: "Play Store builds targeting API 29+ trigger Android SELinux W^X restrictions that block execve() on Linux binaries unpacked into writable app data directories. Just like Termux, targeting API 28 unlocks full arm64 ELF execution for Ubuntu 24.04.5, OpenCode, Git, Node, and Python inside filesDir/rootfs.",
  },
  {
    q: "Why is the APK 4.98 MB if it gives me a full Ubuntu 24.04 environment?",
    a: "The 4.98 MB APK ships the Jetpack Compose Glisse app, Kotlin services, PRoot loader libraries, and Vault engine. On first launch, RuntimeController downloads and verifies ubuntu-base-24.04.5-base-arm64.tar.gz + OpenCode v1.19.4 directly into private storage.",
  },
  {
    q: "Will resetting the Linux container wipe my ChatGPT, Gemini, or Claude logins?",
    a: "No. Vault.kt automatically mirrors ~/.local/share/opencode/auth.json and AGENTS.md rules into persistent files/vault/ before any Reset Runtime action, restoring your multi-account profiles automatically when Ubuntu comes back up.",
  },
  {
    q: "How does PhoneBridge :4097 stay secure on my device?",
    a: "PhoneBridge binds strictly to loopback 127.0.0.1:4097 and requires a fresh 18-byte SecureRandom hex Bearer token generated per runtime launch on /mcp, /preview, and /llm endpoints.",
  },
  {
    q: "Can KodoPocket also connect to my laptop's KodoRun server instead of running locally?",
    a: "Yes. KodoPocket includes a multi-target switcher so you can run completely standalone inside on-device Ubuntu PRoot on the go, or connect to any remote OpenCode / KodoRun LAN endpoint without losing sessions.",
  },
] as const;

export function PocketFaqSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section id="faq" className="scroll-mt-24 relative py-20 sm:py-28">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="relative text-center">
          <div className="pointer-events-none absolute -top-6 right-12 hidden sm:block" aria-hidden="true">
            <TrazoSpeechBubble size={40} rotate={12} />
          </div>
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[var(--accent)]">
            FAQ · KodoPocket Android
          </span>
          <h2 className="mt-2 font-display text-[2rem] font-bold leading-[1.08] tracking-[-0.04em] text-[var(--text-primary)] sm:text-[2.6rem]">
            Everything engineers ask before sideloading.
          </h2>
        </div>

        <div className="relative mt-10 space-y-3">
          <div className="pointer-events-none absolute -left-8 -top-4 z-10 hidden sm:block" aria-hidden="true">
            <TrazoTape size={48} rotate={-22} />
          </div>
          {POCKET_FAQS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={item.q}
                className="kr-box-3d bg-[var(--panel-bg)] px-5 py-4 sm:px-6"
              >
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 text-left"
                >
                  <span className="font-display text-[15.5px] font-bold text-[var(--text-primary)]">
                    {item.q}
                  </span>
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[var(--panel-border)] bg-[var(--page-bg)] transition-transform ${
                      isOpen ? "rotate-45 text-[var(--accent)]" : "text-[var(--text-secondary)]"
                    }`}
                  >
                    <svg
                      viewBox="0 0 16 16"
                      className="h-3.5 w-3.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      aria-hidden="true"
                    >
                      <path d="M8 3v10M3 8h10" />
                    </svg>
                  </span>
                </button>
                {isOpen && (
                  <p className="mt-3 border-t border-[var(--subtle-divide)] pt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
