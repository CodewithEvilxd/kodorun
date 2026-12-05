import * as os from "os";
import * as path from "path";
import { StreamJsonProvider } from "./stream-json.js";

export class CursorProvider extends StreamJsonProvider {
  constructor() {
    const home = os.homedir();
    const localAppData = process.env.LOCALAPPDATA || path.join(home, "AppData", "Local");
    super({
      backend: "cursor",
      displayName: "Cursor",
      binaryCandidates: ["cursor-agent", "agent"],
      extraBinaryPaths: process.platform === "win32"
        ? [
            path.join(localAppData, "Programs", "cursor-agent", "cursor-agent.exe"),
            path.join(localAppData, "cursor-agent", "cursor-agent.exe"),
            path.join(home, ".local", "bin", "cursor-agent.exe"),
            path.join(home, ".local", "bin", "agent.exe"),
          ]
        : [
            path.join(home, ".local", "bin", "cursor-agent"),
            path.join(home, ".local", "bin", "agent"),
          ],
      authEnvKey: "CURSOR_API_KEY",
      defaultModels: [
        { id: "auto", name: "Auto", isDefault: true, reasoning: true },
        { id: "composer-1", name: "Composer 1", reasoning: true },
        { id: "sonnet-4.6", name: "Claude 4.6 Sonnet", reasoning: true },
        { id: "opus-4.6", name: "Claude 4.6 Opus", reasoning: true },
        { id: "gpt-5.3-codex", name: "GPT-5.3 Codex", reasoning: true },
        { id: "gemini-2.5-pro", name: "Gemini 2.5 Pro", reasoning: true },
      ],
      buildArgs: ({ prompt, remoteSessionId, modelId, agent }) => {
        const args = [
          "-p",
          prompt,
          "--output-format",
          "stream-json",
          "--stream-partial-output",
        ];
        if (agent === "plan") {
          args.push("--mode=plan");
        } else {
          args.push("--force");
        }
        if (remoteSessionId) {
          args.push("--resume", remoteSessionId);
        }
        if (modelId && modelId !== "auto") {
          args.push("--model", modelId);
        }
        return args;
      },
    });
  }
}
