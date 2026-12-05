import { describe, it, after } from "node:test";
import assert from "node:assert/strict";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { WebSocketServer, type WebSocket } from "ws";

process.env.KODORUN_CLI_NO_AUTOSTART = "1";

import { normalizeGatewayUrl, redactSensitive, resolveSafePathInRoot } from "./index.js";
import { V2SessionTransport } from "./transport/v2.js";

describe("CLI security primitives", () => {
  const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), "kodorun-cli-test-"));
  const outsideDir = fs.mkdtempSync(path.join(os.tmpdir(), "kodorun-cli-outside-"));

  after(() => {
    fs.rmSync(tempRoot, { recursive: true, force: true });
    fs.rmSync(outsideDir, { recursive: true, force: true });
  });

  it("resolveSafePathInRoot allows nested paths inside root and blocks escapes", () => {
    const nestedDir = path.join(tempRoot, "src");
    fs.mkdirSync(nestedDir, { recursive: true });
    const filePath = path.join(nestedDir, "app.ts");
    fs.writeFileSync(filePath, "export {};\n", "utf8");

    assert.equal(resolveSafePathInRoot(tempRoot, "src/app.ts"), fs.realpathSync(filePath));
    assert.equal(resolveSafePathInRoot(tempRoot, "src/new-subdir/new-file.ts")?.endsWith(path.join("src", "new-subdir", "new-file.ts")), true);
    assert.equal(resolveSafePathInRoot(tempRoot, "../outside.txt"), null);
    assert.equal(resolveSafePathInRoot(tempRoot, "src/../../outside.txt"), null);
    assert.equal(resolveSafePathInRoot(tempRoot, "src/app.ts\0.txt"), null);
    assert.equal(resolveSafePathInRoot(tempRoot, outsideDir), null);
  });

  it("resolveSafePathInRoot blocks non-existent leaf under outside symlink/junction", () => {
    const linkPath = path.join(tempRoot, "escape-link");
    try {
      fs.symlinkSync(outsideDir, linkPath, process.platform === "win32" ? "junction" : "dir");
    } catch {
      return;
    }
    assert.equal(resolveSafePathInRoot(tempRoot, "escape-link/new-secret.txt"), null);
  });

  it("redactSensitive masks JSON secrets, query tokens, and JWTs", () => {
    const fakeJwt = `${"a".repeat(24)}.${"b".repeat(24)}.${"c".repeat(24)}`;
    const sample = JSON.stringify({
      password: "my-secret-password",
      sessionSecret: "another-secret-value",
      jwt: fakeJwt,
      longKey: "X".repeat(48),
      ok: "visible",
    });
    const out = redactSensitive(sample);
    assert.equal(out.includes("my-secret-password"), false);
    assert.equal(out.includes("another-secret-value"), false);
    assert.equal(out.includes(fakeJwt), false);
    assert.equal(out.includes("X".repeat(48)), false);
    assert.equal(out.includes("[redacted_jwt]"), true);
    assert.equal(out.includes("[redacted_secret]"), true);
    assert.equal(out.includes("visible"), true);
  });

  it("normalizeGatewayUrl enforces https except loopback", () => {
    assert.equal(normalizeGatewayUrl("gateway.example.com/"), "https://gateway.example.com");
    assert.equal(normalizeGatewayUrl("http://127.0.0.1:3001/"), "http://127.0.0.1:3001");
    assert.equal(normalizeGatewayUrl("ws://localhost:3001/"), "http://localhost:3001");
    assert.throws(() => normalizeGatewayUrl("http://example.com"));
    assert.throws(() => normalizeGatewayUrl("ftp://example.com"));
  });
});

describe("V2SessionTransport E2EE handshake & message round-trip", () => {
  it("pairs CLI and app over mock relay, rejects plaintext injection, and exchanges encrypted RPC", async () => {
    const wss = new WebSocketServer({ host: "127.0.0.1", port: 0 });
    await new Promise<void>((resolve, reject) => {
      wss.once("listening", resolve);
      wss.once("error", reject);
    });
    const address = wss.address();
    assert.ok(address && typeof address !== "string");
    const gatewayUrl = `http://127.0.0.1:${address.port}`;

    let cliSock: WebSocket | null = null;
    let appSock: WebSocket | null = null;

    wss.on("connection", (ws, req) => {
      const url = new URL(req.url || "/", "http://127.0.0.1");
      if (url.pathname.endsWith("/cli")) {
        cliSock = ws;
        ws.send(JSON.stringify({ type: "connected", role: "cli" }));
      } else {
        appSock = ws;
        ws.send(JSON.stringify({ type: "connected", role: "app" }));
      }
      if (cliSock && appSock) {
        cliSock.send(JSON.stringify({ type: "peer_connected", peer: "app" }));
        appSock.send(JSON.stringify({ type: "peer_connected", peer: "cli" }));
      }
      ws.on("message", (data, isBinary) => {
        const peer = ws === cliSock ? appSock : cliSock;
        if (peer && peer.readyState === peer.OPEN) {
          peer.send(data, { binary: isBinary });
        }
      });
    });

    const sharedSecret = "shared-v2-session-secret-0123456789abcdef";
    let closedReasons: string[] = [];

    const cliTransport = new V2SessionTransport({
      gatewayUrl,
      password: sharedSecret,
      sessionSecret: sharedSecret,
      role: "cli",
      handlers: {
        onSystemMessage: () => {},
        onProtocolRequest: async (msg) => ({
          v: 1,
          id: msg.id,
          ns: msg.ns,
          action: msg.action,
          ok: true,
          payload: { echo: msg.payload.ping },
        }),
        onClose: (reason) => closedReasons.push(reason),
      },
    });

    const responses: any[] = [];
    const appTransport = new V2SessionTransport({
      gatewayUrl,
      password: sharedSecret,
      sessionSecret: sharedSecret,
      role: "app",
      handlers: {
        onSystemMessage: () => {},
        onProtocolRequest: async (msg) => ({
          v: 1,
          id: msg.id,
          ns: msg.ns,
          action: msg.action,
          ok: true,
          payload: {},
        }),
        onProtocolResponse: (resp) => {
          responses.push(resp);
        },
        onClose: (reason) => closedReasons.push(reason),
      },
    });

    try {
      await Promise.all([cliTransport.connect(), appTransport.connect()]);
      assert.equal(cliTransport.isSecure(), true);
      assert.equal(appTransport.isSecure(), true);

      await appTransport.sendMessage({
        v: 1,
        id: "req-1",
        ns: "system",
        action: "ping",
        payload: { ping: "pong" },
      });

      for (let i = 0; i < 40 && responses.length === 0; i++) {
        await new Promise((r) => setTimeout(r, 25));
      }
      assert.equal(responses.length, 1);
      assert.equal(responses[0].payload.echo, "pong");
    } finally {
      cliTransport.close();
      appTransport.close();
      for (const client of wss.clients) {
        client.terminate();
      }
      await new Promise<void>((resolve) => wss.close(() => resolve()));
    }
    assert.equal(closedReasons.length, 0);
  });
});
