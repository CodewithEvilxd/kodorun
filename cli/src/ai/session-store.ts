import { spawn, spawnSync, ChildProcess, StdioOptions } from "child_process";
import * as fs from "fs";
import * as os from "os";
import * as path from "path";
import type { AiBackend, MessageInfo, SessionInfo } from "./interface.js";

function quoteWindowsCmdArg(arg: string): string {
  if (!arg) return '""';
  const sanitized = arg.replace(/\0/g, "").replace(/\r?\n/g, " ");
  if (!/[\s"&|^<>()%]/.test(sanitized)) return sanitized;
  return `"${sanitized.replace(/"/g, '""').replace(/%/g, "^%")}"`;
}

function resolveNpmCmdJsEntry(cmdPath: string): string | null {
  try {
    const content = fs.readFileSync(cmdPath, "utf8");
    const match = content.match(/"%dp0%\\([^"\r\n]+\.(?:mjs|cjs|js))"/i);
    if (!match?.[1]) return null;
    const candidate = path.resolve(path.dirname(cmdPath), match[1]);
    return fs.existsSync(candidate) ? candidate : null;
  } catch {
    return null;
  }
}

export function spawnCliBinary(
  executablePath: string,
  args: string[],
  options: { cwd: string; env: NodeJS.ProcessEnv; stdio: StdioOptions },
): ChildProcess {
  if (process.platform === "win32" && /\.(cmd|bat)$/i.test(executablePath)) {
    const jsEntry = resolveNpmCmdJsEntry(executablePath);
    if (jsEntry) {
      return spawn(process.execPath, [jsEntry, ...args], {
        ...options,
        shell: false,
      });
    }
    const comspec = process.env.COMSPEC || "cmd.exe";
    const commandLine = `"${[executablePath, ...args].map(quoteWindowsCmdArg).join(" ")}"`;
    return spawn(comspec, ["/d", "/s", "/c", commandLine], {
      ...options,
      shell: false,
      windowsVerbatimArguments: true,
    });
  }
  return spawn(executablePath, args, {
    ...options,
    shell: false,
  });
}

export interface StoredSessionRecord {
  id: string;
  remoteSessionId?: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  cwd: string;
  messages: MessageInfo[];
}

export function getKodoRunDataDir(): string {
  if (process.platform === "win32") {
    const appData = process.env.APPDATA || path.join(os.homedir(), "AppData", "Roaming");
    return path.join(appData, "kodorun");
  }
  if (process.platform === "darwin") {
    return path.join(os.homedir(), "Library", "Application Support", "kodorun");
  }
  const xdg = process.env.XDG_CONFIG_HOME || path.join(os.homedir(), ".config");
  return path.join(xdg, "kodorun");
}

function normalizePathKey(dirPath: string): string {
  try {
    const resolved = fs.realpathSync(dirPath);
    return process.platform === "win32" ? resolved.toLowerCase() : resolved;
  } catch {
    const resolved = path.resolve(dirPath);
    return process.platform === "win32" ? resolved.toLowerCase() : resolved;
  }
}

export function resolveExecutable(candidates: string[], extraPaths: string[] = []): string | null {
  for (const extra of extraPaths) {
    if (extra && fs.existsSync(extra)) {
      return extra;
    }
  }

  for (const candidate of candidates) {
    const checker = process.platform === "win32" ? "where" : "which";
    const probe = spawnSync(checker, [candidate], {
      stdio: ["ignore", "pipe", "ignore"],
      encoding: "utf8",
      shell: false,
    });
    if (!probe.error && probe.status === 0 && probe.stdout) {
      const lines = probe.stdout
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);
      if (process.platform === "win32") {
        const preferred =
          lines.find((line) => /\.(exe|cmd|bat|com)$/i.test(line)) ??
          lines.find((line) => fs.existsSync(`${line}.exe`)) ??
          lines.find((line) => fs.existsSync(`${line}.cmd`)) ??
          lines[0];
        if (preferred) {
          if (!path.extname(preferred)) {
            if (fs.existsSync(`${preferred}.exe`)) return `${preferred}.exe`;
            if (fs.existsSync(`${preferred}.cmd`)) return `${preferred}.cmd`;
          }
          if (!/\.ps1$/i.test(preferred)) return preferred;
          const base = preferred.replace(/\.ps1$/i, "");
          if (fs.existsSync(`${base}.cmd`)) return `${base}.cmd`;
          if (fs.existsSync(`${base}.exe`)) return `${base}.exe`;
          return preferred;
        }
      } else if (lines[0]) {
        return lines[0];
      }
    }
  }

  return null;
}

export function loadAuthSecrets(): Record<string, string> {
  const filePath = path.join(getKodoRunDataDir(), "ai-auth.json");
  try {
    if (!fs.existsSync(filePath)) return {};
    const parsed = JSON.parse(fs.readFileSync(filePath, "utf8"));
    return parsed && typeof parsed === "object" ? parsed as Record<string, string> : {};
  } catch {
    return {};
  }
}

export function saveAuthSecret(envKey: string, value: string): void {
  const dir = getKodoRunDataDir();
  const filePath = path.join(dir, "ai-auth.json");
  fs.mkdirSync(dir, { recursive: true });
  const existing = loadAuthSecrets();
  existing[envKey] = value;
  fs.writeFileSync(filePath, JSON.stringify(existing, null, 2), { encoding: "utf8", mode: 0o600 });
}

export class LocalAiSessionStore {
  private readonly filePath: string;
  private readonly cwdKey: string;
  private sessions = new Map<string, StoredSessionRecord>();

  constructor(backend: AiBackend, cwd: string = process.cwd()) {
    this.cwdKey = normalizePathKey(cwd);
    const dir = path.join(getKodoRunDataDir(), "ai-sessions");
    this.filePath = path.join(dir, `${backend}.json`);
    this.loadFromDisk();
  }

  private loadFromDisk(): void {
    try {
      if (!fs.existsSync(this.filePath)) return;
      const parsed = JSON.parse(fs.readFileSync(this.filePath, "utf8"));
      if (!Array.isArray(parsed)) return;
      for (const item of parsed) {
        if (!item || typeof item !== "object") continue;
        const rec = item as Partial<StoredSessionRecord>;
        if (typeof rec.id !== "string" || typeof rec.cwd !== "string") continue;
        this.sessions.set(rec.id, {
          id: rec.id,
          remoteSessionId: typeof rec.remoteSessionId === "string" ? rec.remoteSessionId : undefined,
          title: typeof rec.title === "string" && rec.title.trim() ? rec.title : "Conversation",
          createdAt: typeof rec.createdAt === "number" ? rec.createdAt : Date.now(),
          updatedAt: typeof rec.updatedAt === "number" ? rec.updatedAt : Date.now(),
          cwd: rec.cwd,
          messages: Array.isArray(rec.messages) ? rec.messages : [],
        });
      }
    } catch {
      // Ignore corrupt session store and start cleanly
    }
  }

  private saveToDisk(): void {
    try {
      fs.mkdirSync(path.dirname(this.filePath), { recursive: true, mode: 0o700 });
      const payload = JSON.stringify(Array.from(this.sessions.values()), null, 2);
      fs.writeFileSync(this.filePath, payload, { encoding: "utf8", mode: 0o600 });
    } catch {
      // Best-effort persistence only
    }
  }

  listForWorkspace(): StoredSessionRecord[] {
    return Array.from(this.sessions.values())
      .filter((s) => normalizePathKey(s.cwd) === this.cwdKey)
      .sort((a, b) => a.updatedAt - b.updatedAt);
  }

  get(id: string): StoredSessionRecord | undefined {
    return this.sessions.get(id);
  }

  upsert(record: StoredSessionRecord): StoredSessionRecord {
    this.sessions.set(record.id, record);
    this.saveToDisk();
    return record;
  }

  delete(id: string): boolean {
    const deleted = this.sessions.delete(id);
    if (deleted) this.saveToDisk();
    return deleted;
  }

  touch(id: string): void {
    const rec = this.sessions.get(id);
    if (!rec) return;
    rec.updatedAt = Date.now();
    this.saveToDisk();
  }

  appendMessage(sessionId: string, message: MessageInfo): void {
    const rec = this.sessions.get(sessionId);
    if (!rec) return;
    const idx = rec.messages.findIndex((m) => m.id === message.id);
    if (idx >= 0) {
      rec.messages[idx] = message;
    } else {
      rec.messages.push(message);
    }
    rec.updatedAt = Date.now();
    this.saveToDisk();
  }

  upsertPart(sessionId: string, messageId: string, role: "user" | "assistant", part: Record<string, unknown>): void {
    const rec = this.sessions.get(sessionId);
    if (!rec) return;
    let msg = rec.messages.find((m) => m.id === messageId);
    if (!msg) {
      msg = { id: messageId, role, parts: [], time: Date.now() };
      rec.messages.push(msg);
    }
    const partId = typeof part.id === "string" ? part.id : undefined;
    const parts = msg.parts as Array<Record<string, unknown>>;
    const existingIdx = partId ? parts.findIndex((p) => p.id === partId) : -1;
    if (existingIdx >= 0) {
      parts[existingIdx] = part;
    } else {
      parts.push(part);
    }
    rec.updatedAt = Date.now();
    this.saveToDisk();
  }

  toSessionInfo(rec: StoredSessionRecord): SessionInfo {
    return {
      id: rec.id,
      title: rec.title,
      time: { created: rec.createdAt, updated: rec.updatedAt },
    };
  }
}
