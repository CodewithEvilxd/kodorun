import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";

export const SERVER_CONFIG_STORAGE_KEY = "@kodorun_server_config_v1";

export interface ServerConfig {
  managerUrl: string;
  gatewayUrl: string;
  isCustom: boolean;
}

function normalizeBaseUrl(raw: string | undefined, fallback: string, defaultScheme: "https" | "wss"): string {
  const trimmed = (raw ?? "").trim().replace(/\/+$/, "");
  if (!trimmed) return fallback;
  if (/^[a-z]+:\/\//i.test(trimmed)) return trimmed;
  return `${defaultScheme}://${trimmed}`;
}

function normalizeOptionalUrl(raw: string | undefined): string {
  return (raw ?? "").trim().replace(/\/+$/, "");
}

export const ENV_SITE_URL = normalizeBaseUrl(
  process.env.EXPO_PUBLIC_SITE_URL,
  "https://kodorun.vercel.app",
  "https"
);

export const ENV_GITHUB_URL = normalizeBaseUrl(
  process.env.EXPO_PUBLIC_GITHUB_URL,
  "https://github.com/codewithevilxd/kodorun",
  "https"
);

export const ENV_MANAGER_URL = normalizeBaseUrl(
  process.env.EXPO_PUBLIC_MANAGER_URL,
  "https://kodorun-production.up.railway.app",
  "https"
);

export const ENV_GATEWAY_URL = normalizeBaseUrl(
  process.env.EXPO_PUBLIC_GATEWAY_URL,
  "wss://imaginative-communication-production-1235543a.up.railway.app",
  "wss"
);

export const ENV_UPDATE_CHECK_URL = normalizeOptionalUrl(
  process.env.EXPO_PUBLIC_UPDATE_CHECK_URL
);

export const ENV_HOT_UPDATER_URL = normalizeOptionalUrl(
  process.env.EXPO_PUBLIC_HOT_UPDATER_URL
);

export const ENV_TRANSCRIBE_URL = normalizeOptionalUrl(
  process.env.EXPO_PUBLIC_TRANSCRIBE_URL
);

export const ENV_FEEDBACK_URL = normalizeOptionalUrl(
  process.env.EXPO_PUBLIC_FEEDBACK_URL
);

export const SERVER_PRESETS = {
  cloud: {
    label: "Default Cloud (.env)",
    managerUrl: ENV_MANAGER_URL,
    gatewayUrl: ENV_GATEWAY_URL,
  },
  adb: {
    label: "USB / Local (adb reverse)",
    managerUrl: "http://127.0.0.1:8899",
    gatewayUrl: "ws://127.0.0.1:3000",
  },
} as const;

let activeServerConfig: ServerConfig = {
  managerUrl: ENV_MANAGER_URL,
  gatewayUrl: ENV_GATEWAY_URL,
  isCustom: false,
};

let serverConfigLoaded = false;
const listeners = new Set<() => void>();

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

export function getSiteUrl(path = ""): string {
  const cleanPath = path ? (path.startsWith("/") ? path : `/${path}`) : "";
  return `${ENV_SITE_URL}${cleanPath}`;
}

export function getGithubUrl(): string {
  return ENV_GITHUB_URL;
}

export function getActiveManagerUrl(): string {
  return activeServerConfig.managerUrl;
}

export function getActiveGatewayUrl(): string {
  return activeServerConfig.gatewayUrl;
}

export function getServerConfigSnapshot(): ServerConfig {
  return activeServerConfig;
}

export async function loadServerConfig(): Promise<ServerConfig> {
  if (serverConfigLoaded) return activeServerConfig;
  serverConfigLoaded = true;
  try {
    const raw = await AsyncStorage.getItem(SERVER_CONFIG_STORAGE_KEY);
    if (!raw) return activeServerConfig;
    const parsed = JSON.parse(raw) as { managerUrl?: unknown; gatewayUrl?: unknown };
    const managerUrl = typeof parsed.managerUrl === "string" && parsed.managerUrl.trim()
      ? normalizeBaseUrl(parsed.managerUrl, ENV_MANAGER_URL, "https")
      : ENV_MANAGER_URL;
    const gatewayUrl = typeof parsed.gatewayUrl === "string" && parsed.gatewayUrl.trim()
      ? normalizeBaseUrl(parsed.gatewayUrl, ENV_GATEWAY_URL, "wss")
      : ENV_GATEWAY_URL;
    activeServerConfig = {
      managerUrl,
      gatewayUrl,
      isCustom: managerUrl !== ENV_MANAGER_URL || gatewayUrl !== ENV_GATEWAY_URL,
    };
    emitChange();
  } catch {
    // Keep .env defaults if stored override cannot be parsed.
  }
  return activeServerConfig;
}

export async function saveServerConfig(input: { managerUrl: string; gatewayUrl: string }): Promise<ServerConfig> {
  const managerUrl = normalizeBaseUrl(input.managerUrl, ENV_MANAGER_URL, "https");
  const gatewayUrl = normalizeBaseUrl(input.gatewayUrl, ENV_GATEWAY_URL, "wss");
  const next: ServerConfig = {
    managerUrl,
    gatewayUrl,
    isCustom: managerUrl !== ENV_MANAGER_URL || gatewayUrl !== ENV_GATEWAY_URL,
  };
  activeServerConfig = next;
  serverConfigLoaded = true;
  if (next.isCustom) {
    await AsyncStorage.setItem(SERVER_CONFIG_STORAGE_KEY, JSON.stringify({ managerUrl, gatewayUrl }));
  } else {
    await AsyncStorage.removeItem(SERVER_CONFIG_STORAGE_KEY);
  }
  emitChange();
  return next;
}

export async function resetServerConfig(): Promise<ServerConfig> {
  activeServerConfig = {
    managerUrl: ENV_MANAGER_URL,
    gatewayUrl: ENV_GATEWAY_URL,
    isCustom: false,
  };
  serverConfigLoaded = true;
  await AsyncStorage.removeItem(SERVER_CONFIG_STORAGE_KEY);
  emitChange();
  return activeServerConfig;
}

export function useServerConfig(): ServerConfig {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => {
        listeners.delete(cb);
      };
    },
    getServerConfigSnapshot,
    getServerConfigSnapshot
  );
}
