import * as os from "os";
import * as path from "path";
import { StreamJsonProvider } from "./stream-json.js";

export class ClaudeCodeProvider extends StreamJsonProvider {
  constructor() {
    const home = os.homedir();
    super({
      backend: "claude",
      displayName: "Claude Code",
      binaryCandidates: ["claude"],
      extraBinaryPaths: [
        path.join(home, ".local", "bin", process.platform === "win32" ? "claude.exe" : "claude"),
        path.join(home, ".claude", "local", process.platform === "win32" ? "claude.exe" : "claude"),
      ],
      authEnvKey: "ANTHROPIC_API_KEY",
      defaultModels: [
        { id: "claude-haiku-4-5", name: "Claude Haiku 4.5", isDefault: true, reasoning: false },
        { id: "claude-sonnet-4-6", name: "Claude Sonnet 4.6", reasoning: true },
        { id: "claude-opus-4-6", name: "Claude Opus 4.6", reasoning: true },
      ],
      buildArgs: ({ prompt, remoteSessionId, localSessionId, isFirstTurn, modelId, agent }) => {
        const args = [
          "-p",
          prompt,
          "--output-format",
          "stream-json",
          "--verbose",
          "--include-partial-messages",
          "--permission-mode",
          agent === "plan" ? "plan" : "acceptEdits",
        ];
        if (!isFirstTurn && remoteSessionId) {
          args.push("--resume", remoteSessionId);
        } else {
          args.push("--session-id", localSessionId);
        }
        if (modelId) {
          args.push("--model", modelId);
        }
        return args;
      },
    });
  }
}
