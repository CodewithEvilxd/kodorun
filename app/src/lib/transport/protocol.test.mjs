import { describe, expect, test } from "bun:test";
import {
  V2_FRAME_ENCRYPTED_MESSAGE,
  buildSessionV2WsUrl,
  decodeV2BinaryFrame,
  encodeV2EncryptedFrame,
  isEncryptedProtocolEnvelope,
  isProtocolRequest,
  isProtocolResponse,
  isV2HandshakeFrame,
} from "./protocol";

describe("app v2 transport protocol codecs", () => {
  test("buildSessionV2WsUrl handles https, loopback http, and generation query", () => {
    expect(buildSessionV2WsUrl("https://gw.example.com", "app", "pw123", 2)).toBe(
      "wss://gw.example.com/v2/ws/app?password=pw123&generation=2"
    );
    expect(buildSessionV2WsUrl("http://127.0.0.1:3001", "cli", "pw123", null)).toBe(
      "ws://127.0.0.1:3001/v2/ws/cli?password=pw123"
    );
    expect(() => buildSessionV2WsUrl("http://insecure.example.com", "app", "pw123")).toThrow();
  });

  test("encodeV2EncryptedFrame and decodeV2BinaryFrame round-trip frames and reject corrupt headers", () => {
    const payload = new Uint8Array([1, 2, 3, 4, 5]);
    const encoded = encodeV2EncryptedFrame(payload);
    const decoded = decodeV2BinaryFrame(encoded);
    expect(decoded).not.toBeNull();
    expect(decoded.type).toBe(V2_FRAME_ENCRYPTED_MESSAGE);
    expect(Array.from(decoded.payload)).toEqual([1, 2, 3, 4, 5]);
    expect(decodeV2BinaryFrame(new Uint8Array([0, 0, 1]))).toBeNull();
    expect(decodeV2BinaryFrame(new Uint8Array([0x4c]))).toBeNull();
  });

  test("protocol type guards validate requests, responses, handshakes, and envelopes", () => {
    const req = { v: 1, id: "1", ns: "fs", action: "read", payload: { path: "a" } };
    const resp = { v: 1, id: "1", ns: "fs", action: "read", ok: true, payload: {} };
    expect(isProtocolRequest(req)).toBe(true);
    expect(isProtocolResponse(resp)).toBe(true);
    expect(isEncryptedProtocolEnvelope({ kind: "request", message: req })).toBe(true);
    expect(isEncryptedProtocolEnvelope({ kind: "response", message: resp })).toBe(true);
    expect(isV2HandshakeFrame({ t: "kodorun_v2", kind: "client_hello", pubkey: "abc" })).toBe(true);
    expect(isV2HandshakeFrame({ t: "bad", kind: "client_hello", pubkey: "abc" })).toBe(false);
  });
});
