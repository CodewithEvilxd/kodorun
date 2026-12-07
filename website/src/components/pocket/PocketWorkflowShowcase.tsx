"use client";

import { useEffect, useState } from "react";
import { MochiCheck } from "@/components/icons/MochiIcons";
import { KubaiIcon } from "@/lib/kubai";
import {
  TrazoCoralKey,
  TrazoCrayonUnderline,
  TrazoKeyboard,
  TrazoLoopArrow,
  TrazoSpeechBubble,
} from "@/lib/trazo";

type SandboxTab = "proot-cmd" | "api28" | "proc-vfs" | "filesystem";
type BridgeTab = "boot" | "mcp" | "github";

const PROOT_SCRIPT = `LD_LIBRARY_PATH="jniLibs:files/lib" \\
PROOT_LOADER="jniLibs/libproot-loader.so" PROOT_TMP_DIR="files/tmp" \\
libproot.so \\
  --kernel-release=6.2.1-PRoot-Distro --link2symlink --kill-on-exit --root-id \\
  --rootfs=files/rootfs --cwd=/root/work \\
  --bind=/dev --bind=/dev/urandom:/dev/random --bind=/proc \\
  --bind=files/fake/stat:/proc/stat --bind=files/fake/loadavg:/proc/loadavg \\
  --bind=files/fake/uptime:/proc/uptime --bind=files/tmp:/dev/shm \\
  /usr/bin/env -i HOME=/root USER=root SHELL=/bin/bash \\
  NODE_EXTRA_CA_CERTS=/etc/ssl/certs/ca-certificates.crt \\
  /usr/local/bin/opencode serve --hostname 127.0.0.1 --port 4096`;

const BOOT_PIPELINE = [
  {
    step: "01",
    title: "Native Lib Stage",
    desc: "Extracts jniLibs/libtalloc.so -> files/lib/libtalloc.so.2 alongside libproot.so & loader.",
  },
  {
    step: "02",
    title: "Ubuntu 24.04.5 Unpack",
    desc: "Downloads ubuntu-base-24.04.5-base-arm64.tar.gz and initializes filesDir/rootfs cleanly.",
  },
  {
    step: "03",
    title: "DNS, APT & SSL",
    desc: "Writes /etc/resolv.conf, APT::Sandbox::User \"root\", and injects bundled cacert.pem TLS store.",
  },
  {
    step: "04",
    title: "Vault Auto-Restore",
    desc: "Vault.restore() brings back external files/vault/ auth.json & AGENTS.md across resets.",
  },
  {
    step: "05",
    title: "OpenCode Smoke Test",
    desc: "Runs opencode v1.19.4 --version; automatically sets PROOT_NO_SECCOMP=1 on strict kernels.",
  },
] as const;

const PHONE_MCP_ROUTES = [
  {
    route: "POST /mcp",
    title: "Android Hardware MCP",
    desc: "Exposes device Notifications, Alarms, Reminders, Clipboard, GPS Location & Camera directly to OpenCode.",
  },
  {
    route: "GET /preview/<token>/<path>",
    title: "Live Web App Preview",
    desc: "Serves local React, Vite, or static web projects out of ~/work right inside the in-app webview.",
  },
  {
    route: "/llm/<token>/<provider>/...",
    title: "ToolCallFix Proxy",
    desc: "Repairs malformed JSON tool calls from fast models so multi-step coding agents never stall.",
  },
] as const;

export function PocketWorkflowShowcase() {
  const [sandboxTab, setSandboxTab] = useState<SandboxTab>("proot-cmd");
  const [bridgeTab, setBridgeTab] = useState<BridgeTab>("boot");
  const [copiedArgs, setCopiedArgs] = useState(false);
  const [bootStage, setBootStage] = useState<number>(5);
  const [isSimulatingBoot, setIsSimulatingBoot] = useState(false);

  useEffect(() => {
    if (!isSimulatingBoot || bootStage >= 5) return;
    const id = window.setTimeout(() => {
      const next = Math.min(5, bootStage + 1);
      setBootStage(next);
      if (next >= 5) {
        setIsSimulatingBoot(false);
      }
    }, 520);
    return () => window.clearTimeout(id);
  }, [isSimulatingBoot, bootStage]);

  const replayBoot = () => {
    setBridgeTab("boot");
    setBootStage(0);
    setIsSimulatingBoot(true);
  };

  const copyProot = async () => {
    try {
      await navigator.clipboard.writeText(PROOT_SCRIPT);
      setCopiedArgs(true);
      setTimeout(() => setCopiedArgs(false), 1800);
    } catch {
      setCopiedArgs(false);
    }
  };

  return (
    <section id="sandbox" className="scroll-mt-24 relative py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Intro matching KodoRun WorkflowShowcase */}
        <div className="mx-auto max-w-2xl text-center">
          <span className="kr-para bg-[var(--emerald-soft)] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--emerald)]">
            <span className="kr-unskew">Zero Root · On-Device Linux Workflow</span>
          </span>
          <h2 className="mt-4 font-display text-[2.1rem] font-bold leading-[1.08] tracking-[-0.04em] text-[var(--text-primary)] sm:text-[2.75rem]">
            Real Ubuntu 24.04.{" "}
            <span className="relative inline-block tone-2">
              Inside Android app storage.
              <TrazoCrayonUnderline color="#10b981" variant="swoosh" className="mt-0.5" />
            </span>
          </h2>
          <p className="mt-3.5 text-[15.5px] leading-relaxed text-[var(--text-secondary)]">
            KodoPocket packs PRoot binaries, synthetic <code className="font-mono">/proc</code> nodes, foreground watchdog supervision, and PhoneBridge MCP into a 4.98 MB signed APK.
          </p>
        </div>

        {/* CHAPTER 01: Ubuntu 24.04.5 PRoot & API 28 execve() */}
        <div className="mt-16 grid grid-cols-1 items-center gap-10 lg:mt-20 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <span className="font-mono text-xs font-bold uppercase tracking-[0.12em] text-[var(--accent)]">
              01 · ProotCommand.kt
            </span>
            <h3 className="mt-2 font-display text-[1.75rem] font-bold leading-[1.12] tracking-[-0.03em] text-[var(--text-primary)] sm:text-[2.1rem]">
              Native arm64 ELF execution with targetSdk 28.
            </h3>
            <p className="mt-3.5 text-sm leading-[1.7] text-[var(--text-secondary)]">
              Android 10+ Play builds block <code className="font-mono">execve()</code> on downloaded binaries via SELinux <code className="font-mono">app_data_file</code> rules. By targeting API 28 with <code className="font-mono">jniLibs.useLegacyPackaging = true</code>, KodoPocket runs full Ubuntu 24.04.5 ELF binaries (<code className="font-mono">opencode</code>, <code className="font-mono">git</code>, <code className="font-mono">node</code>, <code className="font-mono">python3</code>) cleanly without root.
            </p>
            <ul className="mt-5 space-y-2.5 text-sm text-[var(--text-secondary)]">
              {[
                "Fakes Kernel 6.2.1-PRoot-Distro with --link2symlink --root-id",
                "Synthesizes /proc/{stat,loadavg,uptime} matching device CPU cores",
                "Auto-retries with PROOT_NO_SECCOMP=1 on strict vendor kernels",
              ].map((pt) => (
                <li key={pt} className="flex items-start gap-2.5">
                  <MochiCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--emerald)]" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="relative lg:col-span-7">
            <div className="pointer-events-none absolute -right-5 -top-7 z-20 hidden sm:block" aria-hidden="true">
              <TrazoCoralKey size={46} rotate={14} />
            </div>
            <div className="pointer-events-none absolute -bottom-6 -left-5 z-20 hidden sm:block" aria-hidden="true">
              <TrazoSpeechBubble size={44} rotate={-10} />
            </div>

            <div className="kr-box-3d shot-card-bg relative overflow-hidden p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--subtle-divide)] pb-4">
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      ["proot-cmd", "PRoot Spawn"],
                      ["api28", "API 28 vs 29+"],
                      ["proc-vfs", "Fake /proc"],
                      ["filesystem", "Vault Tree"],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setSandboxTab(id)}
                      className={`kr-para kr-para-interactive px-3 py-1.5 font-mono text-[10.5px] font-bold ${
                        sandboxTab === id
                          ? "bg-[var(--accent)] text-white border-[var(--accent)]"
                          : "bg-[var(--panel-bg)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      <span className="kr-unskew">{label}</span>
                    </button>
                  ))}
                </div>
                {sandboxTab === "proot-cmd" && (
                  <button
                    type="button"
                    onClick={copyProot}
                    className="kr-para kr-para-interactive bg-[var(--panel-bg)] px-2.5 py-1 font-mono text-[10px] font-bold text-[var(--accent)]"
                  >
                    <span className="kr-unskew inline-flex items-center gap-1">
                      <KubaiIcon name={copiedArgs ? "check" : "copy"} mode="line" size={11} />
                      {copiedArgs ? "Copied" : "Copy"}
                    </span>
                  </button>
                )}
              </div>

              <div className="mt-4">
                {sandboxTab === "proot-cmd" && (
                  <pre className="overflow-x-auto rounded-xl border border-white/10 bg-[#0b0d12] p-4 font-mono text-[11px] leading-relaxed text-[#93c5fd]">
                    <code>{PROOT_SCRIPT}</code>
                  </pre>
                )}

                {sandboxTab === "api28" && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-[var(--emerald)]/35 bg-[var(--emerald-soft)] p-4">
                      <div className="font-mono text-[10.5px] font-bold text-[var(--emerald)]">
                        KODOPOCKET · targetSdk = 28
                      </div>
                      <h4 className="mt-1.5 font-display text-base font-bold text-[var(--text-primary)]">
                        Allows <code className="font-mono text-xs">execve()</code> in filesDir
                      </h4>
                      <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                        Identical mechanism to Termux: allows executing unpacked arm64 Ubuntu tools, Node, Python, Git, and OpenCode directly from writable app storage.
                      </p>
                    </div>
                    <div className="rounded-xl border border-[var(--panel-border)] bg-[var(--panel-bg)] p-4">
                      <div className="font-mono text-[10.5px] font-bold text-[var(--amber)]">
                        STANDARD API 29+ RESTRICTION
                      </div>
                      <h4 className="mt-1.5 font-display text-base font-bold text-[var(--text-primary)]">
                        Blocks app_data_file exec
                      </h4>
                      <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                        Play Store targets (&ge; API 29) enforce W^X SELinux denial on writable app folders, triggering <code className="font-mono">EACCES</code> on <code className="font-mono">apt</code> binaries.
                      </p>
                    </div>
                  </div>
                )}

                {sandboxTab === "proc-vfs" && (
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {[
                      ["/proc/stat", "Dynamic per-core cpu0..cpuN counters scaled to availableProcessors()"],
                      ["/proc/loadavg", "0.12 0.07 0.02 2/165 765 (prevents Node/Bun crash)"],
                      ["/proc/version", "6.2.1-PRoot-Distro (proot@android) SMP PREEMPT_DYNAMIC"],
                      ["/dev/shm", "Bound safely to files/tmp for POSIX IPC & Chromium tools"],
                    ].map(([path, desc]) => (
                      <div key={path} className="rounded-xl border border-[var(--panel-border)] bg-[var(--panel-bg)] p-3">
                        <div className="font-mono text-xs font-bold text-[var(--accent)]">{path}</div>
                        <p className="mt-1 text-xs text-[var(--text-secondary)]">{desc}</p>
                      </div>
                    ))}
                  </div>
                )}

                {sandboxTab === "filesystem" && (
                  <pre className="overflow-x-auto rounded-xl border border-white/10 bg-[#0b0d12] p-4 font-mono text-[11px] leading-relaxed text-[#cfd8e3]">
{`app/files/
├── lib/libtalloc.so.2          # Extracted jniLibs native dependency
├── fake/{stat,loadavg,uptime}  # Bind-mounted virtual /proc nodes
├── tmp/                        # PROOT_TMP_DIR scratch & shared memory
├── vault/                      # Survives resetRuntime() + APK updates
│   └── root/.local/share/opencode/auth.json
└── rootfs/                     # Ubuntu 24.04.5 arm64 Linux container
    ├── usr/local/bin/opencode  # v1.19.4 server binary (:4096)
    ├── etc/ssl/certs/ca-certificates.crt
    └── root/work/              # ~/work cloned repositories`}
                  </pre>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* CHAPTER 02: Alternating Left Visual / Right Narrative (5-Stage Boot & PhoneBridge :4097 MCP) */}
        <div className="mt-20 grid grid-cols-1 items-center gap-10 lg:mt-28 lg:grid-cols-12 lg:gap-12">
          <div className="relative order-2 lg:order-1 lg:col-span-7">
            <div className="pointer-events-none absolute -left-5 -top-7 z-20 hidden sm:block" aria-hidden="true">
              <TrazoKeyboard size={48} rotate={-11} />
            </div>
            <div className="pointer-events-none absolute -bottom-7 right-4 z-20 hidden sm:block" aria-hidden="true">
              <TrazoLoopArrow size={44} rotate={-8} />
            </div>

            <div className="kr-box-3d shot-card-bg relative overflow-hidden p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--subtle-divide)] pb-4">
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      ["boot", "5-Stage Boot"],
                      ["mcp", "PhoneBridge :4097"],
                      ["github", "GitHub & git CLI"],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setBridgeTab(id)}
                      className={`kr-para kr-para-interactive px-3 py-1.5 font-mono text-[10.5px] font-bold ${
                        bridgeTab === id
                          ? "bg-[#0055ff] text-white border-[#0055ff]"
                          : "bg-[var(--panel-bg)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      <span className="kr-unskew">{label}</span>
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={replayBoot}
                  className="kr-para kr-para-interactive bg-[var(--emerald-soft)] px-3 py-1 font-mono text-[10.5px] font-bold text-[var(--emerald)]"
                >
                  <span className="kr-unskew">
                    {isSimulatingBoot ? `Booting ${bootStage}/5...` : "Simulate Cold Boot"}
                  </span>
                </button>
              </div>

              <div className="mt-4">
                {bridgeTab === "boot" && (
                  <ol className="space-y-3">
                    {BOOT_PIPELINE.map((item, idx) => {
                      const activeDone = idx + 1 <= bootStage;
                      const current = isSimulatingBoot && idx + 1 === bootStage + 1;
                      return (
                        <li
                          key={item.step}
                          className={`flex items-start gap-3 rounded-xl border px-3.5 py-2.5 transition-all ${
                            current
                              ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                              : activeDone
                                ? "border-[var(--emerald)]/35 bg-[var(--panel-bg)]/95"
                                : "border-[var(--panel-border)] bg-[var(--panel-bg)]/45 opacity-50"
                          }`}
                        >
                          <span
                            className={`kr-para mt-0.5 px-2 py-0.5 font-mono text-[10px] font-bold ${
                              activeDone
                                ? "bg-[var(--emerald-soft)] text-[var(--emerald)]"
                                : "bg-[var(--accent-soft)] text-[var(--accent)]"
                            }`}
                          >
                            <span className="kr-unskew">{activeDone ? "✓" : item.step}</span>
                          </span>
                          <div>
                            <div className="font-display text-sm font-bold text-[var(--text-primary)]">
                              {item.title}
                            </div>
                            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{item.desc}</p>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                )}

                {bridgeTab === "mcp" && (
                  <div className="space-y-3">
                    {PHONE_MCP_ROUTES.map((r) => (
                      <div
                        key={r.route}
                        className="rounded-xl border border-[var(--panel-border)] bg-[var(--panel-bg)]/90 p-3.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-display text-sm font-bold text-[var(--text-primary)]">
                            {r.title}
                          </span>
                          <code className="rounded bg-[var(--accent-soft)] px-2 py-0.5 font-mono text-[10.5px] font-semibold text-[var(--accent)]">
                            {r.route}
                          </code>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                          {r.desc}
                        </p>
                      </div>
                    ))}
                    <div className="rounded-xl border border-[var(--emerald)]/30 bg-[var(--emerald-soft)] px-3.5 py-2 font-mono text-[11px] text-[var(--emerald)]">
                      Secured by per-launch 18-byte SecureRandom hex Bearer token on 127.0.0.1:4097
                    </div>
                  </div>
                )}

                {bridgeTab === "github" && (
                  <div className="space-y-3">
                    <pre className="overflow-x-auto rounded-xl border border-white/10 bg-[#0b0d12] p-4 font-mono text-[11.5px] leading-relaxed text-[#a5f3fc]">
{`// data/GitHub.kt -> Ubuntu guest credentials
$ gh auth status
  ✓ Logged in via GitHub Device Flow
  ✓ Configured git user.name & credential helper
$ ls ~/work
  my-repo/  (full git clone, commit, push & gh pr create)`}
                    </pre>
                    <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                      Sign in once using GitHub Device Code in KodoPocket — Kotlin automatically configures both <code className="font-mono">git</code> and <code className="font-mono">gh</code> inside Ubuntu so your AI agents clone, branch, and open pull requests straight from your phone.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="order-1 lg:order-2 lg:col-span-5">
            <span className="font-mono text-xs font-bold uppercase tracking-[0.12em] text-[var(--emerald)]">
              02 · ServerService.kt &amp; PhoneBridge.kt
            </span>
            <h3 className="mt-2 font-display text-[1.75rem] font-bold leading-[1.12] tracking-[-0.03em] text-[var(--text-primary)] sm:text-[2.1rem]">
              Supervise background builds &amp; give OpenCode phone tools.
            </h3>
            <p className="mt-3.5 text-sm leading-[1.7] text-[var(--text-secondary)]">
              <code className="font-mono">ServerService</code> keeps <code className="font-mono">opencode serve :4096</code> alive under a sticky foreground notification (<code className="font-mono">15s</code> health watchdog, optional <code className="font-mono">PARTIAL_WAKE_LOCK</code>), while <code className="font-mono">PhoneBridge</code> binds <code className="font-mono">127.0.0.1:4097</code> so Ubuntu agents can trigger device tools and host local web previews.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {["15s Watchdog", "PARTIAL_WAKE_LOCK", "SecureRandom Token", "gh CLI Auto-Sync"].map(
                (chip) => (
                  <span key={chip} className="kr-keycap">
                    <span>{chip}</span>
                  </span>
                ),
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
