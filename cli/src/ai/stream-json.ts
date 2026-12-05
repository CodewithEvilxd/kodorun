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

export interface StreamJsonModelSeed {
  id: string;
  name: string;
  isDefault?: boolean;
  reasoning?: boolean;
  attachment?: boolean;
}

export interface StreamJsonProviderConfig {
  backend: AiBackend;
  displayName: string;
  binaryCandidates: string[];
  extraBinaryPaths?: string[];
  authEnvKey: string;
  defaultModels: StreamJsonModelSeed[];
  buildArgs: (opts: {
    prompt: string;
    remoteSessionId?: string;
    localSessionId: string;
    isFirstTurn: boolean;
    modelId?: string;
    agent?: string;
  }) => string[];
}

const DEFAULT_AGENTS = [
  { name: "Build", mode: "build", description: "Default coding mode with workspace edits." },
  { name: "Plan", mode: "plan", description: "Read-only planning and analysis mode." },
] as const;

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" ? value as Record<string, unknown> : {};
}

function readString(value: unknown): string | undefined {
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

export class StreamJsonProvider implements AIProvider {
  private readonly config: StreamJsonProviderConfig;
  private readonly store: LocalAiSessionStore;
  private executablePath: string | null = null;
  private emitter: AiEventEmitter | null = null;
  private activeProcs = new Map<string, ChildProcess>();
  private abortedSessions = new Set<string>();
  private activeStatus = new Map<string, "running" | "idle">();
  private apiKeyOverride: string | null = null;

  constructor(config: StreamJsonProviderConfig) {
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
    for (const [sid, proc] of this.activeProcs) {
      this.abortedSessions.add(sid);
      proc.kill();
    }
    this.activeProcs.clear();
  }

  subscribe(emitter: AiEventEmitter): () => void {
    this.emitter = emitter;
    return () => {
      this.emitter = null;
    };
  }

  async createSession(title?: string): Promise<{ session: SessionInfo }> {
    const id = crypto.randomUUID();
    const now = Date.now();
    const rec = this.store.upsert({
      id,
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
    if (!rec) throw Object.assign(new Error(`Session ${id} not found`), { code: "NotFoundError" });
    return { session: this.store.toSessionInfo(rec) };
  }

  async deleteSession(id: string): Promise<{ deleted: boolean }> {
    const proc = this.activeProcs.get(id);
    if (proc) {
      this.abortedSessions.add(id);
      proc.kill();
      this.activeProcs.delete(id);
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
    for (const [sid, status] of this.activeStatus) {
      out[sid] = { type: status };
    }
    return { statuses: out };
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

  async prompt(
    sessionId: string,
    text: string,
    model?: ModelSelector,
    agent?: string,
    _files: FileAttachment[] = [],
    _codexOptions?: CodexPromptOptions,
  ): Promise<{ ack: true }> {
    const rec = this.store.get(sessionId);
    if (!rec) throw new Error(`Session ${sessionId} not found`);
    if (this.activeProcs.has(sessionId)) {
      throw new Error(`Session ${sessionId} already has an active turn`);
    }

    const userMsgId = crypto.randomUUID();
    const now = Date.now();
    this.store.appendMessage(sessionId, {
      id: userMsgId,
      role: "user",
      parts: [{ id: `${userMsgId}:text`, type: "text", text }],
      time: { created: now, updated: now },
    });
    this.emitter?.({
      type: "message.updated",
      properties: { info: { sessionID: sessionId, id: userMsgId, role: "user", time: { created: now, updated: now } } },
    });
    this.emitter?.({
      type: "message.part.updated",
      properties: {
        part: { id: `${userMsgId}:text`, sessionID: sessionId, messageID: userMsgId, type: "text", text },
        message: { sessionID: sessionId, id: userMsgId, role: "user" },
      },
    });

    if (rec.title === "Conversation" && text.trim()) {
      rec.title = text.replace(/\s+/g, " ").trim().slice(0, 48);
      this.store.upsert(rec);
      this.emitter?.({ type: "session.updated", properties: { info: this.store.toSessionInfo(rec) } });
    }

    this.abortedSessions.delete(sessionId);
    this.activeStatus.set(sessionId, "running");
    this.emitter?.({
      type: "session.status",
      properties: { sessionID: sessionId, status: { type: "running" } },
    });

    void this.runTurn(sessionId, text, model?.modelID, agent).catch((err: unknown) => {
      const message = err instanceof Error ? err.message : String(err);
      this.activeStatus.set(sessionId, "idle");
      this.emitter?.({
        type: "session.status",
        properties: { sessionID: sessionId, status: { type: "idle" } },
      });
      this.emitter?.({
        type: "prompt_error",
        properties: { sessionId, error: message },
      });
    });
    return { ack: true };
  }

  private async runTurn(
    sessionId: string,
    text: string,
    modelId?: string,
    agent?: string,
  ): Promise<void> {
    const rec = this.store.get(sessionId);
    if (!rec) return;

    if (!this.executablePath) {
      await this.init();
    }

    const isFirstTurn = !rec.remoteSessionId;
    const args = this.config.buildArgs({
      prompt: text,
      remoteSessionId: rec.remoteSessionId,
      localSessionId: rec.id,
      isFirstTurn,
      modelId,
      agent,
    });

    const env: NodeJS.ProcessEnv = { ...process.env };
    if (this.apiKeyOverride) {
      env[this.config.authEnvKey] = this.apiKeyOverride;
    }

    const cmdPath = this.executablePath!;
    const proc = spawnCliBinary(cmdPath, args, {
      cwd: rec.cwd,
      env,
      stdio: ["ignore", "pipe", "pipe"],
    });
    this.activeProcs.set(sessionId, proc);

    const assistantMsgId = crypto.randomUUID();
    const startPart: Record<string, unknown> = {
      id: `${assistantMsgId}:start`,
      sessionID: sessionId,
      messageID: assistantMsgId,
      type: "step-start",
      title: "Working",
      time: { start: Date.now() },
    };
    this.store.upsertPart(sessionId, assistantMsgId, "assistant", startPart);
    this.emitPart(sessionId, assistantMsgId, startPart);

    const blocksByIndex = new Map<number, { partId: string; type: "text" | "reasoning" | "tool"; content: string; toolName?: string }>();
    let fallbackTextPartId: string | null = null;
    let fallbackText = "";
    let fallbackReasoningPartId: string | null = null;
    let fallbackReasoning = "";
    let stderrOutput = "";
    let emittedError: string | null = null;

    const rl = createInterface({ input: proc.stdout! });
    rl.on("line", (line) => {
      const trimmed = line.trim();
      if (!trimmed) return;
      let ev: Record<string, unknown>;
      try {
        ev = JSON.parse(trimmed) as Record<string, unknown>;
      } catch {
        return;
      }

      const remoteSid = readString(ev.session_id);
      if (remoteSid && rec.remoteSessionId !== remoteSid) {
        rec.remoteSessionId = remoteSid;
        this.store.upsert(rec);
      }

      const evType = readString(ev.type);

      // Claude token streaming (`--include-partial-messages`)
      if (evType === "stream_event") {
        const inner = asRecord(ev.event);
        const innerType = readString(inner.type);
        const index = typeof inner.index === "number" ? inner.index : 0;

        if (innerType === "content_block_start") {
          const cb = asRecord(inner.content_block);
          const cbType = readString(cb.type);
          if (cbType === "text") {
            blocksByIndex.set(index, { partId: `${assistantMsgId}:text:${index}`, type: "text", content: "" });
          } else if (cbType === "thinking") {
            blocksByIndex.set(index, { partId: `${assistantMsgId}:reasoning:${index}`, type: "reasoning", content: "" });
          } else if (cbType === "tool_use") {
            const toolId = readString(cb.id) ?? `${index}`;
            const toolName = readString(cb.name) ?? "tool";
            const partId = `${assistantMsgId}:tool:${toolId}`;
            blocksByIndex.set(index, { partId, type: "tool", content: "", toolName });
            const part: Record<string, unknown> = {
              id: partId,
              sessionID: sessionId,
              messageID: assistantMsgId,
              type: "tool",
              toolName,
              name: toolName,
              state: "running",
            };
            this.store.upsertPart(sessionId, assistantMsgId, "assistant", part);
            this.emitPart(sessionId, assistantMsgId, part);
          }
          return;
        }

        if (innerType === "content_block_delta") {
          const delta = asRecord(inner.delta);
          const deltaType = readString(delta.type);
          const tracker = blocksByIndex.get(index);
          if (!tracker) return;

          if (deltaType === "text_delta" && typeof delta.text === "string") {
            tracker.content += delta.text;
            const part = {
              id: tracker.partId,
              sessionID: sessionId,
              messageID: assistantMsgId,
              type: "text",
              text: tracker.content,
            };
            this.store.upsertPart(sessionId, assistantMsgId, "assistant", part);
            this.emitPart(sessionId, assistantMsgId, part);
          } else if (deltaType === "thinking_delta" && typeof delta.thinking === "string") {
            tracker.content += delta.thinking;
            const part = {
              id: tracker.partId,
              sessionID: sessionId,
              messageID: assistantMsgId,
              type: "reasoning",
              text: tracker.content,
            };
            this.store.upsertPart(sessionId, assistantMsgId, "assistant", part);
            this.emitPart(sessionId, assistantMsgId, part);
          } else if (deltaType === "input_json_delta" && typeof delta.partial_json === "string") {
            tracker.content += delta.partial_json;
          }
          return;
        }
        return;
      }

      // Cursor reasoning delta/completed
      if (evType === "thinking") {
        const delta = readString(ev.text);
        if (delta) {
          fallbackReasoningPartId = fallbackReasoningPartId ?? `${assistantMsgId}:reasoning`;
          fallbackReasoning += delta;
          const part = {
            id: fallbackReasoningPartId,
            sessionID: sessionId,
            messageID: assistantMsgId,
            type: "reasoning",
            text: fallbackReasoning,
          };
          this.store.upsertPart(sessionId, assistantMsgId, "assistant", part);
          this.emitPart(sessionId, assistantMsgId, part);
        }
        return;
      }

      // Claude & Cursor `assistant` message
      if (evType === "assistant") {
        const msgObj = asRecord(ev.message);
        const content = Array.isArray(msgObj.content) ? msgObj.content : [];
        const errCode = readString(ev.error);

        content.forEach((rawBlock, idx) => {
          const block = asRecord(rawBlock);
          const bType = readString(block.type);
          if (bType === "text" && typeof block.text === "string") {
            const tracker = blocksByIndex.get(idx);
            const partId = tracker?.partId ?? (fallbackTextPartId ??= `${assistantMsgId}:text:fallback`);
            if (errCode && !emittedError) {
              emittedError = block.text;
            }
            // Support both full-text snapshots and partial chunks cleanly
            fallbackText = block.text.startsWith(fallbackText) ? block.text : fallbackText + block.text;
            const part = {
              id: partId,
              sessionID: sessionId,
              messageID: assistantMsgId,
              type: "text",
              text: tracker ? (block.text || tracker.content) : fallbackText,
            };
            this.store.upsertPart(sessionId, assistantMsgId, "assistant", part);
            this.emitPart(sessionId, assistantMsgId, part);
          } else if (bType === "thinking" && typeof block.thinking === "string") {
            const tracker = blocksByIndex.get(idx);
            const partId = tracker?.partId ?? (fallbackReasoningPartId ??= `${assistantMsgId}:reasoning:fallback`);
            const part = {
              id: partId,
              sessionID: sessionId,
              messageID: assistantMsgId,
              type: "reasoning",
              text: block.thinking,
            };
            this.store.upsertPart(sessionId, assistantMsgId, "assistant", part);
            this.emitPart(sessionId, assistantMsgId, part);
          } else if (bType === "tool_use") {
            const toolId = readString(block.id) ?? String(idx);
            const toolName = readString(block.name) ?? "tool";
            const partId = `${assistantMsgId}:tool:${toolId}`;
            const part = {
              id: partId,
              sessionID: sessionId,
              messageID: assistantMsgId,
              type: "tool",
              toolName,
              name: toolName,
              state: "running",
              input: block.input ?? {},
            };
            this.store.upsertPart(sessionId, assistantMsgId, "assistant", part);
            this.emitPart(sessionId, assistantMsgId, part);
          }
        });
        return;
      }

      // Claude `user` message carrying `tool_result`
      if (evType === "user") {
        const msgObj = asRecord(ev.message);
        const content = Array.isArray(msgObj.content) ? msgObj.content : [];
        for (const rawBlock of content) {
          const block = asRecord(rawBlock);
          if (block.type === "tool_result") {
            const toolUseId = readString(block.tool_use_id);
            if (!toolUseId) continue;
            const partId = `${assistantMsgId}:tool:${toolUseId}`;
            const existingMsg = this.store.get(sessionId)?.messages.find((m) => m.id === assistantMsgId);
            const existingPart = (existingMsg?.parts as Array<Record<string, unknown>> | undefined)?.find((p) => p.id === partId);
            const output = typeof block.content === "string"
              ? block.content
              : Array.isArray(block.content)
                ? block.content.map((c) => readString(asRecord(c).text) ?? JSON.stringify(c)).join("\n")
                : JSON.stringify(block.content ?? "");
            const part: Record<string, unknown> = {
              ...(existingPart ?? { id: partId, sessionID: sessionId, messageID: assistantMsgId, type: "tool", toolName: "tool" }),
              state: block.is_error === true ? "error" : "completed",
              output,
            };
            this.store.upsertPart(sessionId, assistantMsgId, "assistant", part);
            this.emitPart(sessionId, assistantMsgId, part);
          }
        }
        return;
      }

      // Cursor `tool_call` event
      if (evType === "tool_call") {
        const callId = readString(ev.call_id) ?? crypto.randomUUID();
        const subtype = readString(ev.subtype);
        const toolObj = asRecord(ev.tool_call);
        const toolKey = Object.keys(toolObj)[0] ?? "tool";
        const toolPayload = asRecord(toolObj[toolKey]);
        const partId = `${assistantMsgId}:tool:${callId}`;
        const part: Record<string, unknown> = {
          id: partId,
          sessionID: sessionId,
          messageID: assistantMsgId,
          type: "tool",
          toolName: toolKey.replace(/ToolCall$/, ""),
          name: toolKey.replace(/ToolCall$/, ""),
          state: subtype === "completed" ? "completed" : "running",
          ...(toolPayload.args !== undefined ? { input: toolPayload.args } : {}),
          ...(toolPayload.result !== undefined ? { output: typeof toolPayload.result === "string" ? toolPayload.result : JSON.stringify(toolPayload.result) } : {}),
        };
        this.store.upsertPart(sessionId, assistantMsgId, "assistant", part);
        this.emitPart(sessionId, assistantMsgId, part);
        return;
      }

      // Final turn result (Claude & Cursor)
      if (evType === "result") {
        if (ev.is_error === true) {
          emittedError = readString(ev.result) ?? emittedError ?? `${this.config.displayName} turn failed`;
        } else if (typeof ev.result === "string" && ev.result.length > 0 && blocksByIndex.size === 0 && !fallbackText) {
          const partId = `${assistantMsgId}:text:result`;
          const part = {
            id: partId,
            sessionID: sessionId,
            messageID: assistantMsgId,
            type: "text",
            text: ev.result,
          };
          this.store.upsertPart(sessionId, assistantMsgId, "assistant", part);
          this.emitPart(sessionId, assistantMsgId, part);
        }
      }
    });

    proc.stderr?.on("data", (chunk: Buffer) => {
      const s = chunk.toString();
      stderrOutput += s;
      this.debugLog("stderr:", s.trim());
    });

    proc.on("error", (err) => {
      this.activeProcs.delete(sessionId);
      this.activeStatus.set(sessionId, "idle");
      this.emitter?.({ type: "session.error", properties: { sessionID: sessionId, error: err.message } });
    });

    proc.on("exit", (code) => {
      this.activeProcs.delete(sessionId);
      this.activeStatus.set(sessionId, "idle");
      const wasAborted = this.abortedSessions.delete(sessionId);

      const finishPart: Record<string, unknown> = {
        id: `${assistantMsgId}:finish`,
        sessionID: sessionId,
        messageID: assistantMsgId,
        type: "step-finish",
        title: wasAborted ? "Interrupted" : (emittedError ? "Failed" : "Completed"),
        time: { end: Date.now() },
      };
      this.store.upsertPart(sessionId, assistantMsgId, "assistant", finishPart);
      this.emitPart(sessionId, assistantMsgId, finishPart);
      this.emitter?.({ type: "session.idle", properties: { sessionID: sessionId } });

      if (!wasAborted && (emittedError || (code != null && code !== 0))) {
        const errorText = emittedError ?? (stderrOutput.trim() || `${this.config.displayName} exited with code ${code}`);
        this.emitter?.({ type: "session.error", properties: { sessionID: sessionId, error: errorText } });
      }
    });
  }

  async abort(sessionId: string): Promise<Record<string, never>> {
    const proc = this.activeProcs.get(sessionId);
    if (!proc) {
      this.activeStatus.set(sessionId, "idle");
      return {};
    }
    this.abortedSessions.add(sessionId);
    proc.kill();
    return {};
  }

  async agents(): Promise<{ agents: unknown }> {
    return { agents: [...DEFAULT_AGENTS] };
  }

  async providers(): Promise<ProviderInfo> {
    const providerId = this.config.backend;
    const models = Object.fromEntries(
      this.config.defaultModels.map((m) => [
        m.id,
        {
          id: m.id,
          name: m.name,
          provider: providerId,
          capabilities: {
            reasoning: m.reasoning ?? true,
            attachment: m.attachment ?? false,
            toolcall: true,
          },
        },
      ]),
    );
    const defaultModel = this.config.defaultModels.find((m) => m.isDefault)?.id ?? this.config.defaultModels[0]?.id;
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

  async permissionReply(): Promise<Record<string, never>> {
    return {};
  }
}
