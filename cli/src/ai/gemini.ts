import * as os from "os";
import * as path from "path";
import { AcpProvider } from "./acp.js";

export class GeminiProvider extends AcpProvider {
  constructor() {
    const appData = process.env.APPDATA || path.join(os.homedir(), "AppData", "Roaming");
    super({
      backend: "gemini",
      displayName: "Gemini",
      binaryCandidates: ["gemini"],
      extraBinaryPaths: process.platform === "win32"
        ? [path.join(appData, "npm", "gemini.cmd")]
        : [],
      acpArgs: ["--acp"],
      authEnvKey: "GEMINI_API_KEY",
      authMethodId: "gemini-api-key",
      defaultModels: [
        { id: "gemini-2.5-flash-lite", name: "Gemini 2.5 Flash Lite", isDefault: true, reasoning: false, attachment: true },
        { id: "gemini-2.5-flash", name: "Gemini 2.5 Flash", reasoning: true, attachment: true },
        { id: "gemini-2.5-pro", name: "Gemini 2.5 Pro", reasoning: true, attachment: true },
        { id: "gemini-3-pro-preview", name: "Gemini 3 Pro Preview", reasoning: true, attachment: true },
        { id: "gemini-3-flash-preview", name: "Gemini 3 Flash Preview", reasoning: true, attachment: true },
      ],
    });
  }
}
