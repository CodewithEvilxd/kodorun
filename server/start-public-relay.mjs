import { spawn } from "node:child_process";
import crypto from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const MANAGER_DIR = path.join(HERE, "manager");
const PROXY_DIR = path.join(HERE, "proxy");

const adminPassword = process.env.MANAGER_ADMIN_PASSWORD || crypto.randomBytes(12).toString("hex");
const proxyPassword = process.env.PROXY_PASSWORD || crypto.randomBytes(16).toString("hex");

function startTunnel(port, label) {
  return new Promise((resolve, reject) => {
    const proc = spawn("cloudflared", ["tunnel", "--no-autoupdate", "--url", `http://127.0.0.1:${port}`], {
      stdio: ["ignore", "pipe", "pipe"],
    });
    let resolved = false;
    const onData = (chunk) => {
      const text = chunk.toString();
      const match = text.match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/i);
      if (match && !resolved) {
        resolved = true;
        resolve({ url: match[0], proc });
      }
    };
    proc.stdout.on("data", onData);
    proc.stderr.on("data", onData);
    proc.on("error", (err) => !resolved && reject(err));
    setTimeout(() => !resolved && reject(new Error(`${label} tunnel URL timeout`)), 25_000);
  });
}

async function waitHealthy(url, label) {
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`${url}/health`);
      if (res.ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`${label} failed /health`);
}

console.log("[kodorun-relay] Creating temporary Cloudflare public HTTPS tunnels...");
const [mgrTunnel, proxyTunnel] = await Promise.all([
  startTunnel(8899, "manager"),
  startTunnel(3000, "proxy"),
]);

const mgrUrl = mgrTunnel.url;
const proxyUrl = proxyTunnel.url;
const gatewayWss = proxyUrl.replace(/^https:/, "wss:");

const mgr = spawn("bun", ["run", "src/index.ts"], {
  cwd: MANAGER_DIR,
  env: {
    ...process.env,
    PORT: "8899",
    MANAGER_ADMIN_PASSWORD: adminPassword,
    PROXY_PASSWORD: proxyPassword,
    PROXIES: proxyUrl,
  },
  stdio: ["ignore", "pipe", "pipe"],
});
mgr.stdout.on("data", (d) => process.stdout.write(`[manager] ${d}`));
mgr.stderr.on("data", (d) => process.stderr.write(`[manager] ${d}`));

await waitHealthy("http://127.0.0.1:8899", "manager");

const proxy = spawn("bun", ["run", "src/index.ts"], {
  cwd: PROXY_DIR,
  env: {
    ...process.env,
    PORT: "3000",
    PUBLIC_URL: proxyUrl,
    MANAGER_URL: "http://127.0.0.1:8899",
    PROXY_PASSWORD: proxyPassword,
  },
  stdio: ["ignore", "pipe", "pipe"],
});
proxy.stdout.on("data", (d) => process.stdout.write(`[proxy] ${d}`));
proxy.stderr.on("data", (d) => process.stderr.write(`[proxy] ${d}`));

await waitHealthy("http://127.0.0.1:3000", "proxy");

console.log("\n======================================================================");
console.log("KodoRun Public Relay LIVE (Cloudflare Tunnel)");
console.log("----------------------------------------------------------------------");
console.log(`1. Open KodoRun App -> Settings -> Relay & Env Server:`);
console.log(`   Manager URL : ${mgrUrl}`);
console.log(`   Gateway URL : ${gatewayWss}`);
console.log(`2. On your PC repo, start Host CLI:`);
console.log(`   $env:KODORUN_MANAGER_URL="${mgrUrl}"; $env:KODORUN_PROXY_URL="${proxyUrl}"; npx kodorun-cli -n`);
console.log("======================================================================\n");

function shutdown() {
  for (const p of [proxy, mgr, mgrTunnel.proc, proxyTunnel.proc]) {
    try { p.kill(); } catch {}
  }
  process.exit(0);
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
setInterval(() => {}, 60_000);
