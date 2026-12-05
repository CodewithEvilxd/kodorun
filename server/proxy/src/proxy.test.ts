import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { join } from "path";
import { createServer } from "net";

async function getFreePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const srv = createServer();
    srv.unref();
    srv.on("error", reject);
    srv.listen(0, "127.0.0.1", () => {
      const addr = srv.address();
      if (!addr || typeof addr === "string") {
        srv.close(() => reject(new Error("failed to pick port")));
        return;
      }
      const port = addr.port;
      srv.close(() => resolve(port));
    });
  });
}

async function waitForHealth(baseUrl: string, timeoutMs = 8000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`${baseUrl}/health`);
      if (res.ok) return;
    } catch {
      // retry until timeout
    }
    await Bun.sleep(100);
  }
  throw new Error(`Timed out waiting for proxy health at ${baseUrl}`);
}

describe("proxy gateway security & v2 relay", () => {
  let proxyProc: ReturnType<typeof Bun.spawn> | null = null;
  let mockManagerServer: ReturnType<typeof Bun.serve> | null = null;
  let baseUrl = "";
  let wsBase = "";
  const proxyPassword = "proxy-unit-test-password-2026";
  const validSessionPassword = "a".repeat(256);
  let sawGatewayAuthOverWs = false;
  let sawValidatePasswordHeader = false;

  beforeAll(async () => {
    const proxyPort = await getFreePort();
    baseUrl = `http://127.0.0.1:${proxyPort}`;
    wsBase = `ws://127.0.0.1:${proxyPort}`;

    mockManagerServer = Bun.serve({
      port: 0,
      hostname: "127.0.0.1",
      fetch(req, server) {
        const url = new URL(req.url);
        if (url.pathname === "/health") {
          return Response.json({ status: "ok", mode: "manager" });
        }
        if (url.pathname === "/v2/proxy/validate") {
          sawValidatePasswordHeader = req.headers.get("x-proxy-password") === proxyPassword;
          const pw = url.searchParams.get("password");
          if (!sawValidatePasswordHeader) {
            return Response.json({ valid: false, reason: "unauthorized" }, { status: 401 });
          }
          if (pw === validSessionPassword) {
            return Response.json({ valid: true, proxyUrl: baseUrl, code: "TESTCODE" });
          }
          return Response.json({ valid: false, reason: "invalid_password" });
        }
        if (url.pathname === "/v1/gateway/ws") {
          const upgraded = server.upgrade(req, { data: undefined });
          return upgraded ? undefined : Response.json({ error: "upgrade failed" }, { status: 500 });
        }
        return Response.json({ error: "not found" }, { status: 404 });
      },
      websocket: {
        message(ws, message) {
          const parsed = JSON.parse(String(message));
          if (parsed.type === "gateway_auth" && parsed.password === proxyPassword) {
            sawGatewayAuthOverWs = true;
            ws.send(JSON.stringify({ type: "manager_command", command: "ring_update", ring: [baseUrl], ts: Date.now() }));
          }
        },
      },
    });

    const mockManagerUrl = `http://127.0.0.1:${mockManagerServer.port}`;
    proxyProc = Bun.spawn(["bun", "run", "src/index.ts"], {
      cwd: join(import.meta.dir, ".."),
      env: {
        ...process.env,
        PORT: String(proxyPort),
        PUBLIC_URL: baseUrl,
        MANAGER_URL: mockManagerUrl,
        PROXY_PASSWORD: proxyPassword,
      },
      stdout: "pipe",
      stderr: "pipe",
    });

    await waitForHealth(baseUrl);
  });

  afterAll(async () => {
    try {
      proxyProc?.kill();
      await proxyProc?.exited;
    } catch {
      // ignore
    }
    try {
      mockManagerServer?.stop(true);
    } catch {
      // ignore
    }
  });

  test("authenticates /v1/ping and /v1/session/* and connects control WS over ws:// for http:// manager", async () => {
    const unauthPing = await fetch(`${baseUrl}/v1/ping`);
    expect(unauthPing.status).toBe(401);

    const authPing = await fetch(`${baseUrl}/v1/ping`, {
      headers: { "x-proxy-password": proxyPassword },
    });
    expect(authPing.status).toBe(200);
    expect(authPing.headers.get("x-frame-options")).toBe("DENY");

    const preloadUnauth = await fetch(`${baseUrl}/v1/session/preload`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ password: validSessionPassword }),
    });
    expect(preloadUnauth.status).toBe(401);

    // Wait briefly for startup control WS connect over ws://
    for (let i = 0; i < 20 && !sawGatewayAuthOverWs; i++) {
      await Bun.sleep(50);
    }
    expect(sawGatewayAuthOverWs).toBe(true);
  });

  test("relays /v2/ws/{cli,app} messages when authorized by manager and rejects unauthorized passwords", async () => {
    const rejectedRes = await fetch(
      `${wsBase.replace("ws://", "http://")}/v2/ws/cli?password=wrong-password`
    );
    expect(rejectedRes.status).toBe(403);
    expect(sawValidatePasswordHeader).toBe(true);

    const cliWs = new WebSocket(`${wsBase}/v2/ws/cli?password=${encodeURIComponent(validSessionPassword)}`);
    const appWs = new WebSocket(`${wsBase}/v2/ws/app?password=${encodeURIComponent(validSessionPassword)}`);

    const cliRecv: string[] = [];
    const appRecv: string[] = [];

    await new Promise<void>((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error("relay timeout")), 5000);
      let appConnectedPeer = false;
      let cliConnectedPeer = false;
      let sentPing = false;

      const maybeSend = () => {
        if (appConnectedPeer && cliConnectedPeer && !sentPing) {
          sentPing = true;
          appWs.send(JSON.stringify({ hello: "from-app" }));
        }
      };

      cliWs.onmessage = (evt) => {
        const text = String(evt.data);
        cliRecv.push(text);
        if (text.includes("peer_connected")) {
          cliConnectedPeer = true;
          maybeSend();
          return;
        }
        if (text.includes("from-app")) {
          cliWs.send(JSON.stringify({ hello: "from-cli" }));
        }
      };

      appWs.onmessage = (evt) => {
        const text = String(evt.data);
        appRecv.push(text);
        if (text.includes("peer_connected")) {
          appConnectedPeer = true;
          maybeSend();
          return;
        }
        if (text.includes("from-cli")) {
          clearTimeout(timeout);
          resolve();
        }
      };

      cliWs.onerror = () => reject(new Error("cliWs error"));
      appWs.onerror = () => reject(new Error("appWs error"));
    });

    expect(cliRecv.some((m) => m.includes("from-app"))).toBe(true);
    expect(appRecv.some((m) => m.includes("from-cli"))).toBe(true);

    appWs.close();
    cliWs.close();
  });
});
