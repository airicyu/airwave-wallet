/**
 * Default Jupiter and OpenRouter API bases, and the URL a call should use.
 * Does not read settings or perform HTTP.
 */

export const DEFAULT_JUPITER_API_URL = "https://api.jup.ag";
export const DEFAULT_OPENROUTER_API_URL = "https://openrouter.ai";

function httpsBase(url: string): boolean {
  try {
    const parsed = new URL(url);
    if (parsed.username || parsed.password) return false;
    if (!parsed.hostname) return false;
    if (parsed.protocol === "https:") return true;
    if (parsed.protocol === "http:") {
      return parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1";
    }
    return false;
  } catch {
    return false;
  }
}

/** Empty, debug off, or not an http(s) base: the built-in Jupiter origin. */
export function effectiveJupiterApiUrl(stored: string | undefined): string {
  const t = (stored ?? "").trim().replace(/\/+$/, "");
  if (!t || !httpsBase(t)) return DEFAULT_JUPITER_API_URL;
  return t;
}

/** Empty, debug off, or not an http(s) base: the built-in OpenRouter origin. */
export function effectiveOpenRouterApiUrl(stored: string | undefined): string {
  const t = (stored ?? "").trim().replace(/\/+$/, "");
  if (!t || !httpsBase(t)) return DEFAULT_OPENROUTER_API_URL;
  return t;
}

export function jupiterApiUrlForCall(settings: { debugModeEnabled: boolean; jupiterApiUrl: string }): string {
  if (!settings.debugModeEnabled) return DEFAULT_JUPITER_API_URL;
  return effectiveJupiterApiUrl(settings.jupiterApiUrl);
}

export function openRouterApiUrlForCall(settings: { debugModeEnabled: boolean; openRouterApiUrl: string }): string {
  if (!settings.debugModeEnabled) return DEFAULT_OPENROUTER_API_URL;
  return effectiveOpenRouterApiUrl(settings.openRouterApiUrl);
}

type MainnetBlockhashProbeSettings = {
  debugModeEnabled: boolean;
  mainnetBlockhashRpcUrl: string;
};

/**
 * Debug Mainnet blockhash RPC override when it should win the isBlockhashValid probe.
 * Returns the trimmed base only when debug is on and the field is a valid non-empty http(s) URL.
 * Empty, invalid, or debug-off values return "" so a ready custom Mainnet RPC can still be used.
 */
export function debugMainnetBlockhashOverrideUrl(settings: MainnetBlockhashProbeSettings): string {
  if (!settings.debugModeEnabled) return "";
  const t = settings.mainnetBlockhashRpcUrl.trim();
  if (t && isVendorApiUrlDraft(t)) return effectiveJupiterApiUrl(t);
  return "";
}

/**
 * Fallback Mainnet isBlockhashValid URL when the debug override does not win
 * and no custom Mainnet RPC is ready. Debug off, or a blank or illegal field,
 * uses the official Mainnet URL. Debug on uses mainnetBlockhashRpcUrl when that
 * string is a valid non-empty http(s) base.
 */
export function mainnetBlockhashProbeUrl(settings: MainnetBlockhashProbeSettings): string {
  return debugMainnetBlockhashOverrideUrl(settings) || "https://api.mainnet-beta.solana.com";
}

/**
 * Mainnet URL for the sign-transaction isBlockhashValid probe.
 * A filled Debug mainnetBlockhashRpcUrl wins even if a custom Mainnet RPC is ready.
 * Otherwise a non-empty readyCustomMainnetRpcUrl is used; else mainnetBlockhashProbeUrl.
 */
export function resolveMainnetBlockhashProbeUrl(
  settings: MainnetBlockhashProbeSettings,
  readyCustomMainnetRpcUrl: string,
): string {
  const debugUrl = debugMainnetBlockhashOverrideUrl(settings);
  if (debugUrl) return debugUrl;
  const custom = readyCustomMainnetRpcUrl.trim();
  if (custom) return custom;
  return mainnetBlockhashProbeUrl(settings);
}

/** True when a settings patch may store this vendor base (empty keeps the runtime default). */
export function isVendorApiUrlDraft(url: string): boolean {
  const t = url.trim();
  if (!t) return true;
  return httpsBase(t);
}
