const LOOPBACK_PATTERN = /^(?:localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\]|::1)(?::(\d{1,5}))?(\/.*|\?.*|#.*)?$/i;

function isLoopbackHostname(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  return lower === "localhost" || lower === "127.0.0.1" || lower === "0.0.0.0" || lower === "::1" || lower === "[::1]";
}

/**
 * Extracts the TCP port when a URL targets localhost / loopback on the host.
 */
export function extractLocalhostPort(rawUrl: string): number | null {
  try {
    const parsed = new URL(rawUrl);
    if (!isLoopbackHostname(parsed.hostname)) return null;
    if (parsed.port) {
      const port = Number(parsed.port);
      return Number.isInteger(port) && port >= 1 && port <= 65535 ? port : null;
    }
    if (parsed.protocol === "https:") return 443;
    if (parsed.protocol === "http:") return 80;
    return null;
  } catch {
    return null;
  }
}

/**
 * Normalizes Browser URL bar input so bare localhost/loopback addresses
 * (such as `localhost:3001` or `127.0.0.1:5173`) resolve to `http://`
 * instead of being sent to web search or forced to `https://`.
 */
export function resolveBrowserUrlInput(rawInput: string): { url: string; localPort: number | null } {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { url: "", localPort: null };
  }

  let candidate = trimmed;
  if (!/^https?:\/\//i.test(candidate)) {
    const localMatch = candidate.match(LOOPBACK_PATTERN);
    if (localMatch) {
      candidate = `http://${candidate}`;
    } else if (candidate.includes(".") && !candidate.includes(" ")) {
      candidate = `https://${candidate}`;
    } else {
      candidate = `https://www.google.com/search?q=${encodeURIComponent(candidate)}`;
    }
  }

  try {
    const parsed = new URL(candidate);
    const hostLower = parsed.hostname.toLowerCase();
    // Route 0.0.0.0 and IPv6 ::1 directly to 127.0.0.1 where the phone TCP tunnel listens.
    if (hostLower === "0.0.0.0" || hostLower === "::1" || hostLower === "[::1]") {
      parsed.hostname = "127.0.0.1";
    }
    const normalized = parsed.toString();
    return {
      url: normalized,
      localPort: extractLocalhostPort(normalized),
    };
  } catch {
    return {
      url: candidate,
      localPort: extractLocalhostPort(candidate),
    };
  }
}
