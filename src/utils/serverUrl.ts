import { Capacitor } from "@capacitor/core";

export function isNativeApp(): boolean {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

export function normalizeServerUrl(rawUrl?: string): string {
  const trimmed = (rawUrl || "").trim();
  if (!trimmed) return "";

  let candidate = trimmed.replace(/\/+$/, "");
  if (!/^https?:\/\//i.test(candidate)) {
    const isLocalHost =
      /^localhost\b/i.test(candidate) ||
      /^127\.0\.0\.1\b/.test(candidate) ||
      /^10\.\d+\.\d+\.\d+/.test(candidate) ||
      /^192\.168\.\d+\.\d+/.test(candidate);
    candidate = `${isLocalHost ? "http" : "https"}://${candidate}`;
  }

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return "";
    }
    return `${parsed.protocol}//${parsed.host}${parsed.pathname.replace(/\/+$/, "")}`;
  } catch {
    return "";
  }
}

export function getSavedServerUrl(): string {
  if (typeof localStorage === "undefined") return "";
  try {
    const raw = localStorage.getItem("zoya_app_config");
    if (!raw) return "";
    const parsed = JSON.parse(raw);
    return normalizeServerUrl(parsed?.serverUrl);
  } catch {
    return "";
  }
}

export function getApiEndpoint(path: string, explicitServerUrl?: string): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const base = normalizeServerUrl(explicitServerUrl);
  if (base) {
    return `${base}${normalizedPath}`;
  }
  return normalizedPath;
}

export function getLiveWsEndpoint(explicitServerUrl?: string): string {
  const base = normalizeServerUrl(explicitServerUrl);
  if (base) {
    const wsBase = base.replace(/^https:/i, "wss:").replace(/^http:/i, "ws:");
    return `${wsBase}/api/live-ws`;
  }
  const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  return `${protocol}//${window.location.host}/api/live-ws`;
}
