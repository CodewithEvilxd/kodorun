"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ANDROID_APK, APP_SHOWCASE_SHOTS, HOW_TO_USE_STEPS, INSTALL_METHODS } from "@/data/kodorun";
import { KubaiIcon } from "@/lib/kubai";
import { MochiDownload } from "@/components/icons/MochiIcons";
import { TrazoDownArrow, TrazoRocket } from "@/lib/trazo";

export function InstallSection() {
  const [selectedId, setSelectedId] = useState<string>("cli");
  const [selectedShotId, setSelectedShotId] = useState<string>(APP_SHOWCASE_SHOTS[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const active = INSTALL_METHODS.find((m) => m.id === selectedId) ?? INSTALL_METHODS[0];
  const activeShot =
    APP_SHOWCASE_SHOTS.find((shot) => shot.id === selectedShotId) ?? APP_SHOWCASE_SHOTS[0];

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <section
      id="quickstart"
      className="bg-[var(--page-bg)] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Direct Android Release APK Card */}
        <div
          id="apk-download"
          className="mb-16 rounded-2xl border border-[var(--panel-border)] bg-[var(--panel-bg)] p-6 shadow-[0_24px_48px_-24px_rgba(15,23,42,0.2)] sm:p-8"
        >
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-[var(--subtle-divide)] bg-[var(--page-bg)] px-3 py-1 font-mono text-[11px] font-semibold text-[var(--emerald)]">
                <span className="h-2 w-2 rounded-full bg-[var(--emerald)]" />
                <span>SIGNED RELEASE APK · v{ANDROID_APK.version} ({ANDROID_APK.arch})</span>
              </div>
              <h2 className="mt-3 font-display text-[1.85rem] font-semibold leading-[1.08] tracking-[-0.03em] text-[var(--text-primary)] sm:text-[2.25rem]">
                Download KodoRun for Android.
              </h2>
              <p className="mt-3 text-[14.5px] leading-[1.68] text-[var(--text-secondary)]">
                Install the signed release build directly on your Android phone ({ANDROID_APK.minAndroid}) to pair with your PC over XChaCha20 V2 E2EE, run AI agents, use the 24fps Rust PTY terminal, edit files, and preview localhost ports.
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[11.5px] text-[var(--text-secondary)]">
                <span>Package: {ANDROID_APK.packageId}</span>
                <span>·</span>
                <span>Size: {ANDROID_APK.sizeLabel}</span>
                <span>·</span>
                <span>Arch: {ANDROID_APK.arch}</span>
              </div>
            </div>

            <div className="flex flex-col gap-3 lg:col-span-5">
              <a
                href={ANDROID_APK.href}
                download={ANDROID_APK.fileName}
                data-kubai-trigger
                className="kr-para kr-para-interactive w-full justify-center bg-[var(--accent)] px-5 py-3 text-[14px] font-semibold text-white hover:brightness-110"
              >
                <span className="kr-unskew gap-2.5">
                  <MochiDownload size={18} primaryColor="#ffffff" />
                  <span>Download {ANDROID_APK.fileName}</span>
                </span>
              </a>

              <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--subtle-divide)] bg-[var(--page-bg)] px-3.5 py-2.5 font-mono text-[11.5px] text-[var(--text-secondary)]">
                <span className="truncate">adb install -r {ANDROID_APK.fileName}</span>
                <button
                  type="button"
                  onClick={() => handleCopy(`adb install -r ${ANDROID_APK.fileName}`, "apk-adb")}
                  className="shrink-0 font-semibold text-[var(--accent)] hover:underline"
                >
                  {copiedId === "apk-adb" ? "Copied" : "Copy ADB"}
                </button>
              </div>

              <div className="rounded-xl border border-[var(--subtle-divide)] bg-[var(--page-bg)] px-3.5 py-2 font-mono text-[10.5px] text-[var(--text-tertiary)]">
                SHA-256: <span className="break-all text-[var(--text-secondary)]">{ANDROID_APK.sha256}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.09em] text-[var(--accent)]">
              Quickstart · Under 30 Seconds
            </p>
            <h2 className="mt-3 font-display text-[2rem] font-semibold leading-[1.08] tracking-[-0.04em] text-[var(--text-primary)] sm:text-[2.5rem]">
              One CLI command pairs your entire machine.
            </h2>
            <p className="mt-4 text-[14.5px] leading-[1.68] text-[var(--text-secondary)]">
              Run the Node.js bridge inside any project folder, scan the QR or enter the 6-character pairing code from your mobile client, and start coding natively.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href="/install"
                data-kubai-trigger
                className="kr-para kr-para-interactive bg-[var(--panel-bg)] px-4 py-2 text-[13px] font-semibold text-[var(--text-primary)]"
              >
                <span className="kr-unskew gap-2">
                  <MochiDownload size={16} />
                  <span>Full Install &amp; Usage Guide</span>
                  <KubaiIcon name="arrow-up-right" mode="line" size={14} trigger="parent" />
                </span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="relative">
              <span
                className="absolute -top-6 left-5 z-20 hidden cursor-pointer sm:inline-block"
                aria-hidden="true"
              >
                <TrazoRocket size={44} rotate={-12} />
              </span>
              <span
                className="absolute -top-7 right-7 z-20 hidden cursor-pointer sm:inline-block"
                aria-hidden="true"
              >
                <TrazoDownArrow size={44} rotate={-4} />
              </span>
              <div className="rounded-2xl border border-[var(--panel-border)] bg-[var(--panel-bg)] p-5 shadow-[0_22px_44px_-24px_rgba(15,23,42,0.2)] sm:p-6">
                <div className="flex flex-wrap gap-2 border-b border-[var(--subtle-divide)] pb-4">
                  {INSTALL_METHODS.map((method) => (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => setSelectedId(method.id)}
                      className={`kr-para kr-para-interactive px-3.5 py-1.5 font-mono text-[11.5px] font-semibold ${
                        active.id === method.id
                          ? "bg-[var(--accent)] text-white"
                          : "bg-[var(--page-bg)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      <span className="kr-unskew">{method.label}</span>
                    </button>
                  ))}
                </div>

                <div className="mt-4 space-y-3">
                  <div className="rounded-xl border border-white/10 bg-[#0b0d12] p-4 font-mono text-[12.5px] leading-relaxed text-[#e2e8f0]">
                    <div className="mb-2.5 flex items-center justify-between gap-2 border-b border-white/10 pb-2 text-[10.5px] text-slate-400">
                      <span>{active.tag}</span>
                      <span>bash</span>
                    </div>
                    <div className="flex items-start justify-between gap-3">
                      <pre className="overflow-x-auto whitespace-pre-wrap">
                        <code>{active.command}</code>
                      </pre>
                      <button
                        type="button"
                        data-kubai-trigger
                        onClick={() => handleCopy(active.command, `${active.id}-main`)}
                        aria-label="Copy command"
                        className="pl-pill shrink-0 rounded-xl border border-white/15 bg-white/5 px-2.5 py-1.5 text-[11px] text-white/85 hover:bg-white/10"
                      >
                        <KubaiIcon
                          name={copiedId === `${active.id}-main` ? "check" : "copy"}
                          mode="line"
                          size={14}
                          color={copiedId === `${active.id}-main` ? "#30d158" : "#ffffff"}
                          trigger="parent"
                        />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--subtle-divide)] bg-[var(--page-bg)] px-3.5 py-2.5 font-mono text-[11.5px] text-[var(--text-secondary)]">
                    <span className="truncate">{active.altCommand}</span>
                    <button
                      type="button"
                      onClick={() => handleCopy(active.altCommand, `${active.id}-alt`)}
                      className="shrink-0 text-[var(--accent)] hover:underline"
                    >
                      {copiedId === `${active.id}-alt` ? "Copied" : "Copy alt"}
                    </button>
                  </div>

                  <p className="text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
                    {active.notes}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Real Mobile App Visual Walkthrough */}
        <div id="app-screenshots" className="mt-20">
          <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.09em] text-[var(--accent)]">
                Real Device Captures · Pure iOS Design
              </p>
              <h3 className="mt-2 font-display text-[1.75rem] font-semibold leading-[1.1] tracking-[-0.03em] text-[var(--text-primary)] sm:text-[2.15rem]">
                See KodoRun running live on mobile.
              </h3>
            </div>
            <p className="max-w-md text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
              Captured from our signed v{ANDROID_APK.version} build paired with a workstation over encrypted V2 transport.
            </p>
          </div>

          <div className="kr-box-3d bg-[var(--panel-bg)] p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--subtle-divide)] pb-4">
              <div className="flex flex-wrap gap-2">
                {APP_SHOWCASE_SHOTS.map((shot) => (
                  <button
                    key={shot.id}
                    type="button"
                    onClick={() => setSelectedShotId(shot.id)}
                    className={`kr-para kr-para-interactive px-3.5 py-1.5 font-mono text-[11.5px] font-semibold ${
                      activeShot.id === shot.id
                        ? "bg-[var(--accent)] text-white"
                        : "bg-[var(--page-bg)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    <span className="kr-unskew">
                      {shot.step} · {shot.label}
                    </span>
                  </button>
                ))}
              </div>
              <span className="hidden font-mono text-[11px] font-medium text-[var(--emerald)] sm:inline-flex sm:items-center sm:gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[var(--emerald)]" />
                Signed v{ANDROID_APK.version} Capture
              </span>
            </div>

            {/* Interactive Banner styled cleanly on website Drafting Paper & Theme Palette */}
            <div className="drafting-grid relative mt-5 overflow-hidden rounded-2xl border border-[var(--panel-border)] p-6 sm:p-9 lg:p-10">
              <div
                className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[var(--accent-soft)] blur-3xl"
                aria-hidden="true"
              />
              <div className="relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
                <div className="lg:col-span-6">
                  <span className="kr-para bg-[var(--accent)] px-3 py-1 font-mono text-[10.5px] font-semibold uppercase tracking-[0.06em] text-white">
                    <span className="kr-unskew">{activeShot.eyebrow}</span>
                  </span>

                  <h4 className="mt-4 font-display text-[1.75rem] font-bold leading-[1.08] tracking-[-0.035em] text-[var(--text-primary)] sm:text-[2.25rem]">
                    {activeShot.title}
                  </h4>

                  <p className="mt-3.5 text-[14.5px] leading-[1.68] text-[var(--text-secondary)]">
                    {activeShot.caption}
                  </p>

                  <div className="mt-4 inline-flex max-w-full items-center gap-2 rounded-xl border border-[var(--panel-border)] bg-[var(--page-bg)] px-3.5 py-2 font-mono text-[12px] text-[var(--accent)]">
                    <span className="truncate">{activeShot.command}</span>
                  </div>

                  <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {activeShot.highlights.map((hl) => (
                      <div
                        key={hl.title}
                        className="rounded-xl border border-[var(--panel-border)] bg-[var(--panel-bg)]/95 p-3.5 shadow-[0_10px_24px_-16px_rgba(15,23,42,0.2)]"
                      >
                        <div className="font-display text-[13.5px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
                          {hl.title}
                        </div>
                        <p className="mt-1 text-[12px] leading-relaxed text-[var(--text-secondary)]">
                          {hl.body}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-center lg:col-span-6">
                  <Image
                    src={activeShot.imageSrc}
                    alt={activeShot.alt}
                    width={720}
                    height={680}
                    loading="eager"
                    unoptimized
                    className="block h-auto w-full max-w-[520px] select-none object-contain"
                  />
                </div>
              </div>
            </div>

            {/* Bottom 4-step compact switcher strip */}
            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {APP_SHOWCASE_SHOTS.map((shot) => {
                const isActive = shot.id === activeShot.id;
                return (
                  <button
                    key={shot.id}
                    type="button"
                    onClick={() => setSelectedShotId(shot.id)}
                    className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left transition-all ${
                      isActive
                        ? "border-[var(--accent)] bg-[var(--page-bg)] shadow-[0_10px_24px_-16px_rgba(0,85,255,0.35)]"
                        : "border-[var(--subtle-divide)] bg-[var(--page-bg)]/55 hover:border-[var(--panel-border)]"
                    }`}
                  >
                    <span
                      className={`shrink-0 rounded-md px-2 py-0.5 font-mono text-[10.5px] font-bold ${
                        isActive
                          ? "bg-[var(--accent)] text-white"
                          : "bg-[var(--panel-bg)] text-[var(--text-tertiary)]"
                      }`}
                    >
                      {shot.step}
                    </span>
                    <span className="truncate font-display text-[13px] font-semibold text-[var(--text-primary)]">
                      {shot.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Step-by-Step How to Use Walkthrough */}
        <div id="step-by-step" className="mt-20">
          <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.09em] text-[var(--accent)]">
                Step-by-Step Guide · Mobile + PC
              </p>
              <h3 className="mt-2 font-display text-[1.75rem] font-semibold leading-[1.1] tracking-[-0.03em] text-[var(--text-primary)] sm:text-[2.1rem]">
                How to use KodoRun in 6 simple steps.
              </h3>
            </div>
            <Link
              href="/docs"
              className="font-mono text-[12px] font-semibold text-[var(--accent)] hover:underline"
            >
              Read technical docs -&gt;
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {HOW_TO_USE_STEPS.map((item) => (
              <div
                key={item.step}
                className="flex flex-col justify-between rounded-2xl border border-[var(--panel-border)] bg-[var(--panel-bg)] p-5 shadow-[0_16px_36px_-22px_rgba(15,23,42,0.18)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="kr-para bg-[var(--accent)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-white">
                      <span className="kr-unskew">STEP {item.step}</span>
                    </span>
                  </div>
                  <h4 className="mt-3.5 font-display text-[17px] font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                    {item.title}
                  </h4>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
                    {item.summary}
                  </p>
                </div>

                <div className="mt-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#0b0d12] px-3 py-2 font-mono text-[11.5px] text-[#e2e8f0]">
                    <span className="truncate">{item.command}</span>
                    <button
                      type="button"
                      onClick={() => handleCopy(item.command, `step-${item.step}`)}
                      className="shrink-0 text-[11px] font-semibold text-[#7fb3ff] hover:underline"
                    >
                      {copiedId === `step-${item.step}` ? "Copied" : "Copy"}
                    </button>
                  </div>
                  <p className="text-[12px] leading-relaxed text-[var(--text-tertiary)]">
                    {item.note}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
