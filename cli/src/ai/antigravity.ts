import * as os from "os";
import * as path from "path";
import { AcpProvider } from "./acp.js";

export class AntigravityProvider extends AcpProvider {
  constructor() {
    const home = os.homedir();
    super({
      backend: "antigravity",
      displayName: "Antigravity",
      binaryCandidates: ["agy"],
      extraBinaryPaths: [
        path.join(home, ".gemini", "bin", process.platform === "win32" ? "agy.exe" : "agy"),
      ],
      acpArgs: ["acp", "--include-default-customizations=false"],
      authEnvKey: "GEMINI_API_KEY",
      authMethodId: "gemini-api-key",
      defaultModels: [
        { id: "gemini-3.8-flash-low", name: "Gemini 3.8 Flash (Low)", isDefault: true, reasoning: false, attachment: true },
        { id: "gemini-3.8-flash-medium", name: "Gemini 3.8 Flash (Medium)", reasoning: true, attachment: true },
        { id: "gemini-3.8-flash-high", name: "Gemini 3.8 Flash (High)", reasoning: true, attachment: true },
        { id: "gemini-4-hydrogen-high", name: "Gemini 4 Hydrogen (High)", reasoning: true, attachment: true },
        { id: "gemini-4-hydrogen-xhigh", name: "Gemini 4 Hydrogen (XHigh)", reasoning: true, attachment: true },
        { id: "claude-sonnet-4-6", name: "Claude Sonnet 4.6 (Thinking)", reasoning: true, attachment: true },
        { id: "claude-opus-4-6-thinking", name: "Claude Opus 4.6 (Thinking)", reasoning: true, attachment: true },
        { id: "gpt-oss-120b-medium", name: "GPT-OSS 120B (Medium)", reasoning: true, attachment: false },
      ],
    });
  }
}
