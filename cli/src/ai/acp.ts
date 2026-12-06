import { ChildProcess } from "child_process";
import * as crypto from "crypto";
import { createInterface } from "readline";
import type {
  AIProvider,
  AiBackend,
  AiEventEmitter,
  CodexPromptOptions,
  FileAttachment,
  MessageInfo,
  ModelSelector,
  ProviderInfo,
  SessionInfo,
  ShareInfo,
} from "./interface.js";
import {
  LocalAiSessionStore,
  loadAuthSecrets,
  resolveExecutable,
  saveAuthSecret,
  spawnCliBinary,
} from "./session-store.js";

export interface AcpModelSeed {
  id: string;
  name: string;
  isDefault?: boolean;
  reasoning?: boolean;
  attachment?: boolean;
}

export interface AcpProviderConfig {
  backend: AiBackend;
  displayName: string;
  binaryCandidates: string[];
  extraBinaryPaths?: string[];
  acpArgs: string[];
  authEnvKey: string;
  authMethodId?: string;
  defaultModels: AcpModelSeed[];
  permissionModeFlag?: { plan: string[]; build: string[] };
}

interface PendingRpc {
  resolve: (value: unknown) => void;
  reject: (err: Error) => void;
  timer: ReturnType<typeof setTimeout>;
  resetInactivity?: () => void;
  maxTimer?: ReturnType<typeof setTimeout>;
  sessionId?: string;
}

interface PendingAcpPermission {
  requestId: number | string;
  sessionId: string;
  options: Array<{ optionId: string; kind?: string; name?: string }>;
}

interface ActiveTurnState {
  messageId: string;
  startedAt: number;
  textPartId?: string;
  textContent: string;
  reasoningPartId?: string;
  reasoningContent: string;
  toolPartIds: Map<string, string>;
}

const DEFAULT_AGENTS = [
  { name: "Build", mode: "build", description: "Default coding and execution mode." },
  { name: "Plan", mode: "plan", description: "Read-only planning mode." },
] as const;

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" ? value as Record<string, unknown> : {};
}

function readString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim().length > 0 ? value : undefined;
}

export class AcpProvider implements AIProvider {
  private readonly config: AcpProviderConfig;
  private readonly store: LocalAiSessionStore;
  private executablePath: string | null = null;
  private proc: ChildProcess | null = null;
  private initPromise: Promise<void> | null = null;
  private shuttingDown = false;
  private emitter: AiEventEmitter | null = null;
  private nextId = 1;
  private pending = new Map<string, PendingRpc>();
  private loadedRemoteSessions = new Set<string>();
  private discoveredModels: AcpModelSeed[] = [];
  private discoveredDefaultModel: string | undefined;
  private availableModes = new Map<string, string>();
  private activeTurnBySession = new Map<string, ActiveTurnState>();
  private activeStatusBySession = new Map<string, "running" | "idle">();
  private pendingPermissions = new Map<string, PendingAcpPermission>();
  private apiKeyOverride: string | null = null;

  constructor(config: AcpProviderConfig) {
    this.config = config;
    this.store = new LocalAiSessionStore(config.backend, process.cwd());
    const saved = loadAuthSecrets();
    if (saved[config.authEnvKey]) {
      this.apiKeyOverride = saved[config.authEnvKey];
    }
  }

  private debugLog(message: string, ...args: unknown[]): void {
    if (process.env.KODORUN_DEBUG === "1" || process.env.KODORUN_DEBUG_AI === "1") {
      console.log(`[${this.config.backend}] ${message}`, ...args);
    }
  }

  async init(): Promise<void> {
    const resolved = resolveExecutable(
      this.config.binaryCandidates,
      this.config.extraBinaryPaths ?? [],
    );
    if (!resolved) {
      throw new Error(`${this.config.displayName} CLI is not installed`);
    }
    this.executablePath = resolved;
  }

  async destroy(): Promise<void> {
    this.shuttingDown = true;
    for (const [id, entry] of this.pending) {
      clearTimeout(entry.timer);
      entry.reject(new Error(`${this.config.displayName} provider shut down`));
      this.pending.delete(id);
    }
    if (this.proc) {
      try {
        this.proc.stdin?.end();
      } catch {}
      this.proc.kill();
      this.proc = null;
    }
    this.initPromise = null;
    this.loadedRemoteSessions.clear();
  }

  subscribe(emitter: AiEventEmitter): () => void {
    this.emitter = emitter;
    return () => {
      this.emitter = null;
    };
  }

  private async ensureProcessReady(): Promise<void> {
    if (this.proc && this.proc.exitCode === null) return;
    if (this.initPromise) return this.initPromise;

    this.initPromise = (async () => {
      if (!this.executablePath) {
        await this.init();
      }
      const cmdPath = this.executablePath!;
      const env: NodeJS.ProcessEnv = { ...process.env };
      if (this.apiKeyOverride) {
        env[this.config.authEnvKey] = this.apiKeyOverride;
      }

      this.shuttingDown = false;
      this.loadedRemoteSessions.clear();
      this.proc = spawnCliBinary(cmdPath, this.config.acpArgs, {
        cwd: process.cwd(),
        stdio: ["pipe", "pipe", "pipe"],
        env,
      });

      this.proc.stdin?.on("error", (err) => {
        this.debugLog("stdin error:", err.message);
      });

      const rl = createInterface({ input: this.proc.stdout! });
      rl.on("line", (line) => this.handleLine(line));

      let lastStderr = "";
      this.proc.stderr?.on("data", (chunk: Buffer) => {
        const text = chunk.toString().trim();
        if (text) {
          lastStderr = text.split(/\r?\n/).filter(Boolean).pop() ?? lastStderr;
          this.debugLog("stderr:", text.slice(0, 400));
        }
      });

      this.proc.on("error", (err) => {
        this.debugLog("process error:", err.message);
      });

      this.proc.on("exit", (code) => {
        const wasShuttingDown = this.shuttingDown;
        this.proc = null;
        this.initPromise = null;
        this.loadedRemoteSessions.clear();
        const exitDetail = lastStderr ? `${this.config.displayName} exited (${code}): ${lastStderr.slice(0, 200)}` : `${this.config.displayName} exited (${code})`;
        for (const [key, req] of this.pending) {
          clearTimeout(req.timer);
          if (req.maxTimer) clearTimeout(req.maxTimer);
          req.reject(new Error(exitDetail));
          this.pending.delete(key);
        }
        if (!wasShuttingDown) {
          for (const [sid, status] of this.activeStatusBySession) {
            if (status === "running") {
              this.activeTurnBySession.delete(sid);
              this.activeStatusBySession.set(sid, "idle");
              if (code && code !== 0) {
                this.emitter?.({ type: "session.error", properties: { sessionID: sid, error: exitDetail } });
              } else {
                this.emitter?.({ type: "session.idle", properties: { sessionID: sid } });
              }
            }
          }
        }
      });

      try {
        await this.call("initialize", {
          protocolVersion: 1,
          clientInfo: { name: "kodorun", version: "1.0" },
          clientCapabilities: {},
        });
      } catch (err) {
        const orphan = this.proc;
        this.proc = null;
        try { orphan?.kill(); } catch { /* ignore */ }
        throw err;
      }

      if (this.apiKeyOverride && this.config.authMethodId) {
        await this.call("authenticate", { methodId: this.config.authMethodId }).catch(() => {
          // Best effort for backends that inspect env directly
        });
      }
    })();

    try {
      await this.initPromise;
    } catch (err) {
      this.initPromise = null;
      throw err;
    }
  }

  private sendJson(payload: Record<string, unknown>): void {
    if (!this.proc?.stdin?.writable) {
      throw new Error(`${this.config.displayName} stdin is not writable`);
    }
    this.proc.stdin.write(JSON.stringify(payload) + "\n");
  }

  private call(
    method: string,
    params: unknown,
    timeoutMs = 180_000,
    activityOptions?: { sessionId?: string; maxTimeoutMs?: number },
  ): Promise<unknown> {
    return new Promise((resolve, reject) => {
      const id = this.nextId++;
      const key = String(id);
      const cleanupTimers = (entry?: PendingRpc) => {
        if (!entry) return;
        clearTimeout(entry.timer);
        if (entry.maxTimer) clearTimeout(entry.maxTimer);
      };
      const onInactivityTimeout = () => {
        const entry = this.pending.get(key);
        if (!entry) return;
        cleanupTimers(entry);
        this.pending.delete(key);
        reject(new Error(`${this.config.displayName} RPC timeout: ${method}`));
      };
      const entry: PendingRpc = {
        resolve: (value) => {
          cleanupTimers(entry);
          resolve(value);
        },
        reject: (err) => {
          cleanupTimers(entry);
          reject(err);
        },
        timer: setTimeout(onInactivityTimeout, timeoutMs),
        sessionId: activityOptions?.sessionId,
      };
      if (activityOptions?.sessionId) {
        entry.resetInactivity = () => {
          clearTimeout(entry.timer);
          entry.timer = setTimeout(onInactivityTimeout, timeoutMs);
        };
        const maxTimeoutMs = activityOptions.maxTimeoutMs ?? 45 * 60_000;
        entry.maxTimer = setTimeout(() => {
          if (this.pending.has(key)) {
            cleanupTimers(entry);
            this.pending.delete(key);
            reject(new Error(`${this.config.displayName} exceeded max turn duration (${method})`));
          }
        }, maxTimeoutMs);
      }
      this.pending.set(key, entry);
      try {
        this.sendJson({ jsonrpc: "2.0", id, method, params });
      } catch (err) {
        cleanupTimers(entry);
        this.pending.delete(key);
        reject(err as Error);
      }
    });
  }

  private touchSessionActivity(sessionId: string): void {
    for (const req of this.pending.values()) {
      if (req.sessionId === sessionId && req.resetInactivity) {
        req.resetInactivity();
      }
    }
  }

  private notify(method: string, params: unknown): void {
    this.sendJson({ jsonrpc: "2.0", method, params });
  }

  private handleLine(line: string): void {
    const trimmed = line.trim();
    if (!trimmed) return;
    let msg: Record<string, unknown>;
    try {
      msg = JSON.parse(trimmed) as Record<string, unknown>;
    } catch {
      return;
    }

    if (typeof msg.method === "string") {
      const params = asRecord(msg.params);
      if (msg.id != null) {
        this.handleServerRequest(msg.method, msg.id as number | string, params);
      } else {
        this.handleNotification(msg.method, params);
      }
      return;
    }

    if (msg.id != null) {
      const key = String(msg.id);
      const pending = this.pending.get(key);
      if (!pending) return;
      clearTimeout(pending.timer);
      this.pending.delete(key);
      if (msg.error && typeof msg.error === "object") {
        const errObj = asRecord(msg.error);
        const message = readString(errObj.message) ?? JSON.stringify(msg.error);
        pending.reject(new Error(message));
      } else {
        pending.resolve(msg.result ?? null);
      }
    }
  }

  private handleServerRequest(
    method: string,
    requestId: number | string,
    params: Record<string, unknown>,
  ): void {
    if (method === "session/request_permission") {
      const sessionId = this.resolveLocalSessionId(readString(params.sessionId)) ?? "";
      const toolCall = asRecord(params.toolCall);
      const rawOptions = Array.isArray(params.options) ? params.options : [];
      const options = rawOptions
        .map((opt) => {
          const rec = asRecord(opt);
          const optionId = readString(rec.optionId);
          if (!optionId) return null;
          return {
            optionId,
            kind: readString(rec.kind),
            name: readString(rec.name),
          };
        })
        .filter((o): o is NonNullable<typeof o> => Boolean(o));

      const permissionId = String(requestId);
      const turn = sessionId ? this.activeTurnBySession.get(sessionId) : undefined;
      const callId = readString(toolCall.toolCallId);

      this.pendingPermissions.set(permissionId, {
        requestId,
        sessionId,
        options,
      });

      this.emitter?.({
        type: "permission.updated",
        properties: {
          id: permissionId,
          sessionID: sessionId,
          messageID: turn?.messageId,
          callID: callId,
          type: readString(toolCall.kind) ?? "permission",
          title: readString(toolCall.title) ?? "Permission requested",
          metadata: toolCall,
        },
      });
      return;
    }

    this.sendJson({
      jsonrpc: "2.0",
      id: requestId,
      error: { code: -32601, message: `Unsupported ACP client method: ${method}` },
    });
  }

  private resolveLocalSessionId(remoteOrLocalId: string | undefined): string | undefined {
    if (!remoteOrLocalId) return undefined;
    if (this.store.get(remoteOrLocalId)) return remoteOrLocalId;
    for (const rec of this.store.listForWorkspace()) {
      if (rec.remoteSessionId === remoteOrLocalId) return rec.id;
    }
    return remoteOrLocalId;
  }

  private handleNotification(method: string, params: Record<string, unknown>): void {
    if (method !== "session/update") return;
    const sessionId = this.resolveLocalSessionId(readString(params.sessionId));
    if (!sessionId) return;
    this.touchSessionActivity(sessionId);
    const update = asRecord(params.update);
    const kind = readString(update.sessionUpdate);
    if (!kind) return;

    if (kind === "session_info_update") {
      const title = readString(update.title);
      const rec = this.store.get(sessionId);
      if (rec && title) {
        rec.title = title;
        rec.updatedAt = Date.now();
        this.store.upsert(rec);
        this.emitter?.({ type: "session.updated", properties: { info: this.store.toSessionInfo(rec) } });
      }
      return;
    }

    if (kind === "config_option_update") {
      const opts = Array.isArray(update.configOptions) ? update.configOptions : [];
      for (const opt of opts) {
        const rec = asRecord(opt);
        if (rec.id === "model" && Array.isArray(rec.options)) {
          const mapped: AcpModelSeed[] = [];
          for (const entry of rec.options) {
            const o = asRecord(entry);
            const id = readString(o.value);
            const name = readString(o.name) ?? id;
            if (id && name) mapped.push({ id, name, reasoning: true, attachment: true });
          }
          if (mapped.length > 0) this.discoveredModels = mapped;
        }
      }
      return;
    }

    if (kind === "usage_update") {
      this.emitter?.({
        type: "session.usage",
        properties: { sessionID: sessionId, tokenUsage: update },
      });
      return;
    }

    const turn = this.activeTurnBySession.get(sessionId);
    if (!turn) return;

    if (kind === "agent_message_chunk") {
      const content = asRecord(update.content);
      const chunk = readString(content.text) ?? (typeof content.text === "string" ? content.text : "");
      if (!chunk) return;
      if (!turn.textPartId) {
        turn.textPartId = `${turn.messageId}:text:${crypto.randomUUID()}`;
      }
      turn.textContent += chunk;
      const part: Record<string, unknown> = {
        id: turn.textPartId,
        sessionID: sessionId,
        messageID: turn.messageId,
        type: "text",
        text: turn.textContent,
      };
      this.store.upsertPart(sessionId, turn.messageId, "assistant", part);
      this.emitPart(sessionId, turn.messageId, part);
      return;
    }

    if (kind === "agent_thought_chunk") {
      const content = asRecord(update.content);
      const chunk = readString(content.text) ?? (typeof content.text === "string" ? content.text : "");
      if (!chunk) return;
      if (!turn.reasoningPartId) {
        turn.reasoningPartId = `${turn.messageId}:reasoning:${crypto.randomUUID()}`;
      }
      turn.reasoningContent += chunk;
      const part: Record<string, unknown> = {
        id: turn.reasoningPartId,
        sessionID: sessionId,
        messageID: turn.messageId,
        type: "reasoning",
        text: turn.reasoningContent,
      };
      this.store.upsertPart(sessionId, turn.messageId, "assistant", part);
      this.emitPart(sessionId, turn.messageId, part);
      return;
    }

    if (kind === "tool_call" || kind === "tool_call_update") {
      const callId = readString(update.toolCallId) ?? crypto.randomUUID();
      const partId = turn.toolPartIds.get(callId) ?? `${turn.messageId}:tool:${callId}`;
      turn.toolPartIds.set(callId, partId);
      const rawStatus = readString(update.status) ?? "running";
      const mappedState =
        rawStatus === "completed" ? "completed"
          : rawStatus === "failed" || rawStatus === "error" ? "error"
          : "running";

      const existingMsg = this.store.get(sessionId)?.messages.find((m) => m.id === turn.messageId);
      const existingPart = (existingMsg?.parts as Array<Record<string, unknown>> | undefined)?.find((p) => p.id === partId);

      const outputChunks = Array.isArray(update.content)
        ? update.content
            .map((entry) => readString(asRecord(asRecord(entry).content).text) ?? readString(asRecord(entry).text))
            .filter(Boolean)
            .join("\n")
        : undefined;

      const toolName = readString(update.title)
        ?? readString(update.kind)
        ?? readString(existingPart?.toolName)
        ?? "tool";

      const part: Record<string, unknown> = {
        ...(existingPart ?? {}),
        id: partId,
        sessionID: sessionId,
        messageID: turn.messageId,
        type: "tool",
        toolName,
        name: toolName,
        title: readString(update.title) ?? existingPart?.title,
        state: mappedState,
        ...(update.rawInput !== undefined ? { input: update.rawInput } : {}),
        ...(outputChunks ? { output: outputChunks } : update.rawOutput !== undefined ? { output: update.rawOutput } : {}),
      };
      this.store.upsertPart(sessionId, turn.messageId, "assistant", part);
      this.emitPart(sessionId, turn.messageId, part);
      return;
    }

    if (kind === "plan") {
      const entries = Array.isArray(update.entries) ? update.entries : [];
      const text = entries
        .map((e) => {
          const rec = asRecord(e);
          const status = readString(rec.status) ?? "pending";
          const content = readString(rec.content) ?? "";
          return content ? `- [${status}] ${content}` : "";
        })
        .filter(Boolean)
        .join("\n");
      if (!text) return;
      const part: Record<string, unknown> = {
        id: `${turn.messageId}:plan`,
        sessionID: sessionId,
        messageID: turn.messageId,
        type: "plan",
        text,
      };
      this.store.upsertPart(sessionId, turn.messageId, "assistant", part);
      this.emitPart(sessionId, turn.messageId, part);
    }
  }

  private emitPart(sessionId: string, messageId: string, part: Record<string, unknown>): void {
    this.emitter?.({
      type: "message.updated",
      properties: { info: { sessionID: sessionId, id: messageId, role: "assistant" } },
    });
    this.emitter?.({
      type: "message.part.updated",
      properties: {
        part,
        message: { sessionID: sessionId, id: messageId, role: "assistant" },
      },
    });
  }

  private ingestSessionMetadata(result: Record<string, unknown>): void {
    const modelsObj = asRecord(result.models);
    const availableModels = Array.isArray(modelsObj.availableModels) ? modelsObj.availableModels : [];
    if (availableModels.length > 0) {
      this.discoveredModels = availableModels
        .map((entry) => {
          const rec = asRecord(entry);
          const id = readString(rec.modelId);
          const name = readString(rec.name) ?? id;
          if (!id || !name) return null;
          return { id, name, reasoning: true, attachment: true };
        })
        .filter((item): item is NonNullable<typeof item> => Boolean(item));
      const cur = readString(modelsObj.currentModelId);
      if (cur) this.discoveredDefaultModel = cur;
    }

    const modesObj = asRecord(result.modes);
    const availableModes = Array.isArray(modesObj.availableModes) ? modesObj.availableModes : [];
    for (const mode of availableModes) {
      const rec = asRecord(mode);
      const id = readString(rec.id);
      const name = readString(rec.name)?.toLowerCase();
      if (id && name) {
        if (name.includes("plan")) this.availableModes.set("plan", id);
        if (name.includes("code") || name.includes("agent") || name.includes("build") || name.includes("default") || name.includes("edit")) {
          if (!this.availableModes.has("build")) this.availableModes.set("build", id);
        }
      }
    }
  }

  async createSession(title?: string): Promise<{ session: SessionInfo }> {
    await this.ensureProcessReady();
    const res = asRecord(await this.call("session/new", { cwd: process.cwd(), mcpServers: [] }));
    const remoteSessionId = readString(res.sessionId);
    if (!remoteSessionId) {
      throw new Error(`${this.config.displayName} session/new missing sessionId`);
    }
    this.ingestSessionMetadata(res);
    this.loadedRemoteSessions.add(remoteSessionId);

    const now = Date.now();
    const rec = this.store.upsert({
      id: remoteSessionId,
      remoteSessionId,
      title: title?.trim() || "Conversation",
      createdAt: now,
      updatedAt: now,
      cwd: process.cwd(),
      messages: [],
    });
    return { session: this.store.toSessionInfo(rec) };
  }

  async listSessions(): Promise<{ sessions: unknown }> {
    return {
      sessions: this.store.listForWorkspace().map((rec) => this.store.toSessionInfo(rec)),
    };
  }

  async getSession(id: string): Promise<{ session: SessionInfo }> {
    const rec = this.store.get(id);
    if (!rec) {
      throw Object.assign(new Error(`Session ${id} not found`), { code: "NotFoundError" });
    }
    return { session: this.store.toSessionInfo(rec) };
  }

  async deleteSession(id: string): Promise<{ deleted: boolean }> {
    const rec = this.store.get(id);
    if (rec?.remoteSessionId && this.proc && this.proc.exitCode === null) {
      await this.call("session/close", { sessionId: rec.remoteSessionId }).catch(() => {});
    }
    const deleted = this.store.delete(id);
    if (deleted) {
      this.emitter?.({ type: "session.deleted", properties: { info: { id } } });
    }
    return { deleted };
  }

  async renameSession(id: string, title: string): Promise<{ session: SessionInfo }> {
    const rec = this.store.get(id);
    if (!rec) throw new Error(`Session ${id} not found`);
    rec.title = title;
    rec.updatedAt = Date.now();
    this.store.upsert(rec);
    return { session: this.store.toSessionInfo(rec) };
  }

  async getMessages(sessionId: string): Promise<{ messages: MessageInfo[] }> {
    const rec = this.store.get(sessionId);
    if (!rec) throw Object.assign(new Error(`Session ${sessionId} not found`), { code: "NotFoundError" });
    return { messages: rec.messages };
  }

  async statuses(): Promise<{ statuses: Record<string, unknown> }> {
    const out: Record<string, unknown> = {};
    for (const [sid, status] of this.activeStatusBySession) {
      out[sid] = { type: status };
    }
    return { statuses: out };
  }

  async prompt(
    sessionId: string,
    text: string,
    model?: ModelSelector,
    agent?: string,
    files: FileAttachment[] = [],
    _codexOptions?: CodexPromptOptions,
  ): Promise<{ ack: true }> {
    let rec = this.store.get(sessionId);
    if (!rec) {
      throw new Error(`Session ${sessionId} not found`);
    }

    const userMessageId = crypto.randomUUID();
    const now = Date.now();
    const userMsg: MessageInfo = {
      id: userMessageId,
      role: "user",
      parts: [{ id: `${userMessageId}:text`, type: "text", text }],
      time: { created: now, updated: now },
    };
    this.store.appendMessage(sessionId, userMsg);
    this.emitter?.({
      type: "message.updated",
      properties: { info: { sessionID: sessionId, id: userMessageId, role: "user", time: { created: now, updated: now } } },
    });
    this.emitter?.({
      type: "message.part.updated",
      properties: {
        part: { id: `${userMessageId}:text`, sessionID: sessionId, messageID: userMessageId, type: "text", text },
        message: { sessionID: sessionId, id: userMessageId, role: "user" },
      },
    });

    if (rec.title === "Conversation" && text.trim()) {
      rec.title = text.replace(/\s+/g, " ").trim().slice(0, 48);
      this.store.upsert(rec);
      this.emitter?.({ type: "session.updated", properties: { info: this.store.toSessionInfo(rec) } });
    }

    this.activeStatusBySession.set(sessionId, "running");
    this.emitter?.({
      type: "session.status",
      properties: { sessionID: sessionId, status: { type: "running" } },
    });

    void (async () => {
      try {
        await this.ensureProcessReady();
        let remoteId = rec!.remoteSessionId ?? rec!.id;
        if (!this.loadedRemoteSessions.has(remoteId)) {
          try {
            const loaded = asRecord(await this.call("session/load", { sessionId: remoteId, cwd: rec!.cwd, mcpServers: [] }));
            this.ingestSessionMetadata(loaded);
            this.loadedRemoteSessions.add(remoteId);
          } catch {
            // If load is unavailable or stale, create a fresh remote ACP session and link it
            const fresh = asRecord(await this.call("session/new", { cwd: rec!.cwd, mcpServers: [] }));
            const newRemoteId = readString(fresh.sessionId);
            if (!newRemoteId) throw new Error(`${this.config.displayName} failed to initialize remote session`);
            this.ingestSessionMetadata(fresh);
            this.loadedRemoteSessions.add(newRemoteId);
            rec!.remoteSessionId = newRemoteId;
            this.store.upsert(rec!);
            remoteId = newRemoteId;
          }
        }

        if (model?.modelID) {
          await this.call("session/set_model", { sessionId: remoteId, modelId: model.modelID }).catch(() => {});
        }
        if (agent) {
          const targetMode = this.availableModes.get(agent.toLowerCase()) ?? agent;
          await this.call("session/set_mode", { sessionId: remoteId, modeId: targetMode }).catch(() => {});
        }

        const assistantMsgId = crypto.randomUUID();
        const turn: ActiveTurnState = {
          messageId: assistantMsgId,
          startedAt: Date.now(),
          textContent: "",
          reasoningContent: "",
          toolPartIds: new Map(),
        };
        this.activeTurnBySession.set(sessionId, turn);

        const startPart: Record<string, unknown> = {
          id: `${assistantMsgId}:start`,
          sessionID: sessionId,
          messageID: assistantMsgId,
          type: "step-start",
          title: "Working",
          time: { start: turn.startedAt },
        };
        this.store.upsertPart(sessionId, assistantMsgId, "assistant", startPart);
        this.emitPart(sessionId, assistantMsgId, startPart);

        const promptBlocks: Array<Record<string, unknown>> = [{ type: "text", text }];
        for (const file of files) {
          if (file.url.startsWith("data:") && file.mime.startsWith("image/")) {
            const [, base64Data] = file.url.split(",", 2);
            if (base64Data) {
              promptBlocks.push({ type: "image", mimeType: file.mime, data: base64Data });
            }
          }
        }

        await this.call(
          "session/prompt",
          { sessionId: remoteId, prompt: promptBlocks },
          300_000,
          { sessionId, maxTimeoutMs: 45 * 60_000 },
        );

        const finishPart: Record<string, unknown> = {
          id: `${assistantMsgId}:finish`,
          sessionID: sessionId,
          messageID: assistantMsgId,
          type: "step-finish",
          title: "Completed",
          time: { end: Date.now() },
        };
        this.store.upsertPart(sessionId, assistantMsgId, "assistant", finishPart);
        this.emitPart(sessionId, assistantMsgId, finishPart);
        this.activeTurnBySession.delete(sessionId);
        this.activeStatusBySession.set(sessionId, "idle");
        this.emitter?.({ type: "session.idle", properties: { sessionID: sessionId } });
      } catch (err) {
        const message = (err as Error).message;
        this.activeTurnBySession.delete(sessionId);
        this.activeStatusBySession.set(sessionId, "idle");
        this.emitter?.({ type: "session.error", properties: { sessionID: sessionId, error: message } });
      }
    })();

    return { ack: true };
  }

  async abort(sessionId: string): Promise<Record<string, never>> {
    const rec = this.store.get(sessionId);
    const remoteId = rec?.remoteSessionId ?? sessionId;
    if (this.proc && this.proc.exitCode === null) {
      this.notify("session/cancel", { sessionId: remoteId });
    }
    this.activeStatusBySession.set(sessionId, "idle");
    return {};
  }

  async agents(): Promise<{ agents: unknown }> {
    return { agents: [...DEFAULT_AGENTS] };
  }

  async providers(): Promise<ProviderInfo> {
    const seeds = this.discoveredModels.length > 0 ? this.discoveredModels : this.config.defaultModels;
    const providerId = this.config.backend;
    const models = Object.fromEntries(
      seeds.map((m) => [
        m.id,
        {
          id: m.id,
          name: m.name,
          provider: providerId,
          capabilities: {
            reasoning: m.reasoning ?? true,
            attachment: m.attachment ?? true,
            toolcall: true,
          },
        },
      ]),
    );
    const configuredDefaultId = this.config.defaultModels.find((m) => m.isDefault)?.id;
    const hasConfiguredDefault = configuredDefaultId && seeds.some((m) => m.id === configuredDefaultId);
    const defaultModel =
      (hasConfiguredDefault ? configuredDefaultId : undefined)
      ?? this.discoveredDefaultModel
      ?? seeds.find((m) => m.isDefault)?.id
      ?? seeds[0]?.id;
    return {
      providers: [
        {
          id: providerId,
          name: this.config.displayName,
          source: this.apiKeyOverride || process.env[this.config.authEnvKey] ? "env" : "oauth",
          models,
        },
      ],
      default: defaultModel ? { [providerId]: defaultModel } : {},
    };
  }

  async setAuth(_providerId: string, key: string): Promise<Record<string, never>> {
    const trimmed = key.trim();
    if (!trimmed) throw new Error("API key is required");
    this.apiKeyOverride = trimmed;
    saveAuthSecret(this.config.authEnvKey, trimmed);
    await this.destroy();
    await this.ensureProcessReady();
    return {};
  }

  async command(): Promise<{ result: unknown }> {
    throw new Error(`Slash commands are not supported by ${this.config.displayName} via RPC`);
  }

  async revert(): Promise<Record<string, never>> {
    throw new Error(`Revert is not supported by ${this.config.displayName} yet`);
  }

  async unrevert(): Promise<Record<string, never>> {
    throw new Error(`Unrevert is not supported by ${this.config.displayName} yet`);
  }

  async share(): Promise<{ share: ShareInfo }> {
    return { share: { url: null } };
  }

  async permissionReply(
    sessionId: string,
    permissionId: string,
    response: "once" | "always" | "reject",
  ): Promise<Record<string, never>> {
    const pending = this.pendingPermissions.get(permissionId);
    if (!pending) {
      throw new Error(`Pending permission ${permissionId} not found`);
    }
    this.pendingPermissions.delete(permissionId);

    if (response === "reject") {
      const rejectOpt = pending.options.find((o) => o.kind?.includes("reject"));
      this.sendJson({
        jsonrpc: "2.0",
        id: pending.requestId,
        result: rejectOpt
          ? { outcome: { outcome: "selected", optionId: rejectOpt.optionId } }
          : { outcome: { outcome: "cancelled" } },
      });
    } else {
      const allowOpt = response === "always"
        ? (pending.options.find((o) => o.kind === "allow_always") ?? pending.options.find((o) => o.kind?.includes("allow")) ?? pending.options[0])
        : (pending.options.find((o) => o.kind === "allow_once") ?? pending.options.find((o) => o.kind?.includes("allow")) ?? pending.options[0]);
      this.sendJson({
        jsonrpc: "2.0",
        id: pending.requestId,
        result: allowOpt
          ? { outcome: { outcome: "selected", optionId: allowOpt.optionId } }
          : { outcome: { outcome: "cancelled" } },
      });
    }

    this.emitter?.({
      type: "permission.replied",
      properties: { sessionID: sessionId || pending.sessionId, permissionId, response },
    });
    return {};
  }
}
