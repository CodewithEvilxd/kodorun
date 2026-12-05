import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { mkdtempSync, rmSync } from "fs";
import { join } from "path";
import { tmpdir } from "os";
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
  throw new Error(`Timed out waiting for manager health at ${baseUrl}`);
}

describe("manager production security & v2 pairing flow", () => {
  let tempDir = "";
  let baseUrl = "";
  let managerProc: ReturnType<typeof Bun.spawn> | null = null;
  let mockProxyServer: ReturnType<typeof Bun.serve> | null = null;
  let mockProxyUrl = "";
  const adminPassword = "super-secret-manager-admin-pw-2026";
  const proxyPassword = "super-secret-proxy-password-2026";

  beforeAll(async () => {
    tempDir = mkdtempSync(join(tmpdir(), "kodorun-manager-test-"));
    const managerPort = await getFreePort();
    baseUrl = `http://127.0.0.1:${managerPort}`;

    mockProxyServer = Bun.serve({
      port: 0,
      hostname: "127.0.0.1",
      fetch(req) {
        const path = new URL(req.url).pathname;
        if (path === "/health") {
          return Response.json({ status: "ok", mode: "gateway" });
        }
        if (path === "/v1/ping") {
          const provided = req.headers.get("x-proxy-password") || "";
          if (provided !== proxyPassword) {
            return Response.json({ error: "unauthorized" }, { status: 401 });
          }
          return Response.json({ ok: true });
        }
        if (path === "/v1/connect") {
          return Response.json({ ok: true });
        }
        return Response.json({ error: "not found" }, { status: 404 });
      },
    });
    mockProxyUrl = `http://127.0.0.1:${mockProxyServer.port}`;

    managerProc = Bun.spawn(["bun", "run", "src/index.ts"], {
      cwd: join(import.meta.dir, ".."),
      env: {
        ...process.env,
        PORT: String(managerPort),
        MANAGER_ADMIN_PASSWORD: adminPassword,
        MANAGER_DB_PATH: join(tempDir, "manager.db"),
        PROXIES: "",
      },
      stdout: "pipe",
      stderr: "pipe",
    });

    await waitForHealth(baseUrl);
  });

  afterAll(async () => {
    try {
      managerProc?.kill();
      await managerProc?.exited;
    } catch {
      // ignore cleanup errors
    }
    try {
      mockProxyServer?.stop(true);
    } catch {
      // ignore cleanup errors
    }
    if (tempDir) {
      try {
        rmSync(tempDir, { recursive: true, force: true, maxRetries: 10, retryDelay: 50 });
      } catch {
        // best-effort temp cleanup on Windows file locks
      }
    }
  });

  test("serves security headers on health and admin login HTML", async () => {
    const healthRes = await fetch(`${baseUrl}/health`);
    expect(healthRes.status).toBe(200);
    expect(healthRes.headers.get("x-content-type-options")).toBe("nosniff");
    expect(healthRes.headers.get("x-frame-options")).toBe("DENY");
    expect(healthRes.headers.get("cache-control")).toBe("no-store");

    const htmlRes = await fetch(`${baseUrl}/oldschooladmin`);
    expect(htmlRes.status).toBe(200);
    expect(htmlRes.headers.get("x-frame-options")).toBe("DENY");
    expect(htmlRes.headers.get("content-security-policy")).toContain("default-src 'self'");
  });

  test("enforces admin JWT auth, blocks SSRF URLs, and invalidates JTI on logout", async () => {
    const unauth = await fetch(`${baseUrl}/v1/admin/list`);
    expect(unauth.status).toBe(401);

    const badLogin = await fetch(`${baseUrl}/v1/admin/login`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ password: "wrong-password" }),
    });
    expect(badLogin.status).toBe(401);

    const goodLogin = await fetch(`${baseUrl}/v1/admin/login`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ password: adminPassword }),
    });
    expect(goodLogin.status).toBe(200);
    const loginBody = (await goodLogin.json()) as { token?: string };
    expect(typeof loginBody.token).toBe("string");
    const token = loginBody.token!;

    const listRes = await fetch(`${baseUrl}/v1/admin/list`, {
      headers: { authorization: `Bearer ${token}` },
    });
    expect(listRes.status).toBe(200);

    const ssrfMetadata = await fetch(`${baseUrl}/v1/admin/add`, {
      method: "POST",
      headers: {
        authorization: `Bearer ${token}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({ url: "http://169.254.169.254", proxyPassword }),
    });
    expect(ssrfMetadata.status).toBe(400);

    const nonTlsRemote = await fetch(`${baseUrl}/v1/admin/add`, {
      method: "POST",
      headers: {
        authorization: `Bearer ${token}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({ url: "http://example.com", proxyPassword }),
    });
    expect(nonTlsRemote.status).toBe(400);

    const addProxy = await fetch(`${baseUrl}/v1/admin/add`, {
      method: "POST",
      headers: {
        authorization: `Bearer ${token}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({ url: mockProxyUrl, proxyPassword }),
    });
    expect(addProxy.status).toBe(200);

    const logoutRes = await fetch(`${baseUrl}/v1/admin/logout`, {
      method: "POST",
      headers: { authorization: `Bearer ${token}` },
    });
    expect(logoutRes.status).toBe(200);

    const afterLogout = await fetch(`${baseUrl}/v1/admin/list`, {
      headers: { authorization: `Bearer ${token}` },
    });
    expect(afterLogout.status).toBe(401);
  });

  test("issues v2 password via /v2/qr + /v2/assemble, authenticates /v2/proxy/validate, and revokes cleanly", async () => {
    const qrRes = await fetch(`${baseUrl}/v2/qr`);
    expect(qrRes.status).toBe(200);
    const { code } = (await qrRes.json()) as { code: string };
    expect(code.length).toBeGreaterThanOrEqual(8);

    const wsBase = baseUrl.replace("http://", "ws://");
    const appMessages: any[] = [];
    const cliMessages: any[] = [];

    const appWs = new WebSocket(`${wsBase}/v2/assemble?code=${encodeURIComponent(code)}&role=app`);
    const cliWs = new WebSocket(`${wsBase}/v2/assemble?code=${encodeURIComponent(code)}&role=cli`);

    await new Promise<void>((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error("assemble timeout")), 5000);
      let appClosed = false;
      let cliClosed = false;
      const maybeDone = () => {
        if (
          appMessages.some((m) => m.type === "assembled") &&
          cliMessages.some((m) => m.type === "assembled") &&
          appClosed &&
          cliClosed
        ) {
          clearTimeout(timeout);
          resolve();
        }
      };
      appWs.onmessage = (evt) => {
        const msg = JSON.parse(String(evt.data));
        appMessages.push(msg);
        if (msg.type === "assembled") {
          appWs.send(JSON.stringify({ type: "ack" }));
        }
        maybeDone();
      };
      cliWs.onmessage = (evt) => {
        const msg = JSON.parse(String(evt.data));
        cliMessages.push(msg);
        if (msg.type === "assembled") {
          cliWs.send(JSON.stringify({ type: "ack" }));
        }
        maybeDone();
      };
      appWs.onclose = () => { appClosed = true; maybeDone(); };
      cliWs.onclose = () => { cliClosed = true; maybeDone(); };
      appWs.onerror = () => reject(new Error("appWs error"));
      cliWs.onerror = () => reject(new Error("cliWs error"));
    });

    const issuedApp = appMessages.find((m) => m.type === "assembled")?.password as string;
    const issuedCli = cliMessages.find((m) => m.type === "assembled")?.password as string;
    expect(issuedApp).toBeTruthy();
    expect(issuedApp).toBe(issuedCli);

    appWs.close();
    cliWs.close();

    const proxyRes = await fetch(`${baseUrl}/v2/proxy?password=${encodeURIComponent(issuedApp)}`);
    expect(proxyRes.status).toBe(200);
    const { proxyUrl } = (await proxyRes.json()) as { proxyUrl: string };
    expect(proxyUrl).toBe(mockProxyUrl);

    const unauthValidate = await fetch(
      `${baseUrl}/v2/proxy/validate?password=${encodeURIComponent(issuedApp)}`
    );
    expect(unauthValidate.status).toBe(401);

    const authValidate = await fetch(
      `${baseUrl}/v2/proxy/validate?password=${encodeURIComponent(issuedApp)}`,
      {
        headers: {
          "x-proxy-password": proxyPassword,
          "x-proxy-url": mockProxyUrl,
        },
      }
    );
    expect(authValidate.status).toBe(200);
    const authPayload = (await authValidate.json()) as { valid: boolean; proxyUrl: string };
    expect(authPayload.valid).toBe(true);
    expect(authPayload.proxyUrl).toBe(mockProxyUrl);

    const revokeRes = await fetch(`${baseUrl}/v2/revoke`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ password: issuedApp, reason: "unit-test" }),
    });
    expect(revokeRes.status).toBe(200);

    const postRevokeValidate = await fetch(
      `${baseUrl}/v2/proxy/validate?password=${encodeURIComponent(issuedApp)}`,
      {
        headers: {
          "x-proxy-password": proxyPassword,
          "x-proxy-url": mockProxyUrl,
        },
      }
    );
    const postRevokePayload = (await postRevokeValidate.json()) as { valid: boolean };
    expect(postRevokePayload.valid).toBe(false);
  });
});
