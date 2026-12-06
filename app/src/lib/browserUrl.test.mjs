import { describe, expect, test } from "bun:test";
import { extractLocalhostPort, resolveBrowserUrlInput } from "./browserUrl";

describe("browserUrl resolution & localhost port extraction", () => {
  test("resolves bare localhost:port and 127.0.0.1:port to http:// with localPort", () => {
    expect(resolveBrowserUrlInput("localhost:3001")).toEqual({
      url: "http://localhost:3001/",
      localPort: 3001,
    });
    expect(resolveBrowserUrlInput("127.0.0.1:5173/dashboard?a=1")).toEqual({
      url: "http://127.0.0.1:5173/dashboard?a=1",
      localPort: 5173,
    });
    expect(resolveBrowserUrlInput("0.0.0.0:3001")).toEqual({
      url: "http://127.0.0.1:3001/",
      localPort: 3001,
    });
    expect(resolveBrowserUrlInput("http://[::1]:8080/api")).toEqual({
      url: "http://127.0.0.1:8080/api",
      localPort: 8080,
    });
  });

  test("preserves external domains and plain search queries", () => {
    expect(resolveBrowserUrlInput("kodorun.vercel.app")).toEqual({
      url: "https://kodorun.vercel.app/",
      localPort: null,
    });
    expect(resolveBrowserUrlInput("react native webview")).toEqual({
      url: "https://www.google.com/search?q=react%20native%20webview",
      localPort: null,
    });
  });

  test("extractLocalhostPort handles explicit and implicit HTTP/HTTPS ports", () => {
    expect(extractLocalhostPort("http://localhost:3001/home")).toBe(3001);
    expect(extractLocalhostPort("http://localhost")).toBe(80);
    expect(extractLocalhostPort("https://127.0.0.1")).toBe(443);
    expect(extractLocalhostPort("https://example.com:3001")).toBeNull();
  });
});
