/**
 * chrome.storage key constants and Settings/AccountMeta types with RPC and settings normalization helpers.
 * Does not read or write storage records (see background storage-io).
 */
import { DEFAULT_JUPITER_API_URL, DEFAULT_OPENROUTER_API_URL, heliusApiKeyFromStored } from "../rpc";
import { DEFAULT_DECISIONS_MODEL, DEFAULT_REPORT_MODEL, type TxAiModelMode } from "../tx-ai";
export const STORAGE = {
  settings: "airwave.settings.v1",
  accounts: "airwave.accounts.v1",
  activeAccountId: "airwave.activeAccountId.v1",
  connections: "airwave.connections.v1",
  vault: "airwave.vault.v1",
  /** Integer generation of local records; not the extension X.Y.Z. */
  schemaGeneration: "airwave.schemaGeneration",
  addressBook: "airwave.addressBook.v1",
} as const;

export type AddressCard = {
  id: string;
  name: string;
  /** Base58 target. Absent when `sns` is the stored target. */
  address?: string;
  /** Finished `.sns` name. Absent for an address card. */
  sns?: string;
};

/** This build's local schema generation. Existing `*.v1` keys are generation 1. */
export const CURRENT_SCHEMA_GENERATION = 1;

/** `chrome.storage.session` only: unlock working key. Cleared when the browser closes. Never write to local. */
export const SESSION_UNLOCKED = "airwave.unlocked.session.v1";

export type UiLocale = "zh-Hant" | "zh-Hans" | "en";

/** Wallet shell: standalone window or Chrome side panel (roadmap 0.25.0). */
export type ShellMode = "window" | "sidebar";

export type Cluster = "devnet" | "mainnet";

export type ClusterRpcConfig = {
  /** Custom endpoints (not that cluster's public RPC). */
  urls: string[];
  /** Selected custom URL. Devnet empty = official public RPC; Mainnet empty = unset. */
  active: string;
};

export type Settings = {
  cluster: Cluster;
  /** RPC the current cluster actually uses (Connection / holdings). */
  rpcUrl: string;
  rpcByCluster: Record<Cluster, ClusterRpcConfig>;
  heliusApiUrl: string;
  /** Jupiter tokens API origin. Empty uses DEFAULT_JUPITER_API_URL at call time. */
  jupiterApiUrl: string;
  jupiterApiKey: string;
  /** OpenRouter key for transaction AI. Omitted from public settings. */
  openRouterApiKey: string;
  /** OpenRouter base URL. Empty uses DEFAULT_OPENROUTER_API_URL at call time. Paths are appended by the caller. */
  openRouterApiUrl: string;
  /** Legacy 0.39 single model; migrate-only, not runtime truth. */
  openRouterModel: string;
  /** Legacy 0.39 single model; migrate-only, not runtime truth. */
  openRouterDecisionsModel: string;
  openRouterReportModelMode: TxAiModelMode;
  openRouterReportModelChain: string[];
  openRouterDecisionsModelMode: TxAiModelMode;
  openRouterDecisionsModelChain: string[];
  txAiAnalysisEnabled: boolean;
  /** micro-lamports per CU; default CU price for unsigned legacy and v0. */
  defaultCuPrice: number;
  /** Lamports, decimal string. Default priority fee for v1. */
  defaultPriorityFeeLamports: string;
  locale: UiLocale;
  shell: ShellMode;
  /** First-account RPC guide already seen (Skip or open Settings both count). */
  rpcGuideDismissed: boolean;
  /** Wallet-driven one-transaction actions skip the approval screen; default on. */
  walletAutoApprovalEnabled: boolean;
  /** Idle auto-lock switch; default on. */
  idleAutoLockEnabled: boolean;
  /** Whole minutes for idle lock when enabled; default 10. */
  idleAutoLockMinutes: number;
  /** When off, Jupiter and OpenRouter calls ignore stored debug bases. */
  debugModeEnabled: boolean;
  /** Debug-only Mainnet isBlockhashValid probe URL. When debug is on and this is a valid non-empty URL, it wins over a ready custom Mainnet RPC. Ignored when debug is off. */
  mainnetBlockhashRpcUrl: string;
};

export type AccountKind = "signing" | "readOnly";

export type SigningOrWatchMeta = {
  id: string;
  label: string;
  kind?: AccountKind;
  publicKeyBase58: string;
};

export type CombinedAccountMeta = {
  id: string;
  label: string;
  kind: "combined";
  subPubkeys: string[];
  mainPubkey: string;
  memberNames?: Record<string, string>;
};

export type AccountMeta = SigningOrWatchMeta | CombinedAccountMeta;

export function accountKind(meta: AccountMeta): AccountKind | "combined" {
  if (meta.kind === "combined") return "combined";
  return meta.kind ?? "signing";
}

export type ConnectionRecord = {
  accountId: string;
  connectedAt: number;
  tabIds: number[];
};

export type ConnectionsMap = Record<string, ConnectionRecord>;

export const DEFAULT_SETTINGS: Settings = {
  cluster: "mainnet",
  rpcUrl: "",
  rpcByCluster: {
    devnet: { urls: [], active: "" },
    mainnet: { urls: [], active: "" },
  },
  heliusApiUrl: "",
  jupiterApiUrl: DEFAULT_JUPITER_API_URL,
  jupiterApiKey: "",
  openRouterApiKey: "",
  openRouterApiUrl: DEFAULT_OPENROUTER_API_URL,
  openRouterModel: DEFAULT_REPORT_MODEL,
  openRouterDecisionsModel: DEFAULT_DECISIONS_MODEL,
  openRouterReportModelMode: "default",
  openRouterReportModelChain: [],
  openRouterDecisionsModelMode: "default",
  openRouterDecisionsModelChain: [],
  txAiAnalysisEnabled: true,
  defaultCuPrice: 25_000,
  defaultPriorityFeeLamports: "5000",
  locale: "zh-Hant",
  shell: "window",
  rpcGuideDismissed: false,
  walletAutoApprovalEnabled: true,
  idleAutoLockEnabled: true,
  idleAutoLockMinutes: 10,
  debugModeEnabled: false,
  mainnetBlockhashRpcUrl: "",
};

export const PUBLIC_RPC_BY_CLUSTER: Record<Cluster, string> = {
  devnet: "https://api.devnet.solana.com",
  mainnet: "https://api.mainnet-beta.solana.com",
};

/** Persisted `shell` is ignored; live mode is whether the side panel document is open. */
export function normalizeShellMode(_raw?: unknown): ShellMode {
  return "window";
}

export function isPublicClusterRpc(url: string): boolean {
  const u = url.trim();
  return u === PUBLIC_RPC_BY_CLUSTER.devnet || u === PUBLIC_RPC_BY_CLUSTER.mainnet;
}

export function isAllowedCustomRpc(url: string): boolean {
  try {
    const parsed = new URL(url.trim());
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

export function customRpcForCluster(url: string, cluster: Cluster): string {
  const t = url.trim();
  if (!t || isPublicClusterRpc(t)) return "";
  if (!isAllowedCustomRpc(t)) return "";
  return t;
}

export type PublicSettings = Omit<Settings, "jupiterApiKey" | "heliusApiUrl" | "openRouterApiKey"> & {
  jupiterConfigured: boolean;
  heliusConfigured: boolean;
  openRouterConfigured: boolean;
};

export function toPublicSettings(settings: Settings): PublicSettings {
  const { jupiterApiKey, heliusApiUrl, openRouterApiKey, ...rest } = settings;
  return {
    ...rest,
    jupiterConfigured: jupiterApiKey.trim().length > 0,
    heliusConfigured: heliusApiKeyFromStored(heliusApiUrl) != null,
    openRouterConfigured: openRouterApiKey.trim().length > 0,
  };
}

export function emptyClusterRpc(): ClusterRpcConfig {
  return { urls: [], active: "" };
}

export function normalizeClusterRpc(raw: unknown, cluster: Cluster): ClusterRpcConfig {
  if (typeof raw === "string") {
    const c = customRpcForCluster(raw, cluster);
    return { urls: c ? [c] : [], active: c };
  }
  if (!raw || typeof raw !== "object") return emptyClusterRpc();
  const rec = raw as { urls?: unknown; active?: unknown };
  const urls: string[] = [];
  const seen = new Set<string>();
  const push = (u: unknown): void => {
    const c = customRpcForCluster(typeof u === "string" ? u : "", cluster);
    if (c && !seen.has(c)) {
      seen.add(c);
      urls.push(c);
    }
  };
  if (Array.isArray(rec.urls)) {
    for (const u of rec.urls) push(u);
  }
  const active = customRpcForCluster(
    typeof rec.active === "string" ? rec.active : "",
    cluster,
  );
  if (active && !seen.has(active)) {
    urls.push(active);
  }
  return { urls, active: active && urls.includes(active) ? active : "" };
}

export function isMainnetRpcReady(cfg: ClusterRpcConfig): boolean {
  const active = cfg.active.trim();
  if (!active) return false;
  if (active === PUBLIC_RPC_BY_CLUSTER.mainnet) return false;
  return isAllowedCustomRpc(active) && cfg.urls.includes(active);
}

export function jsonRpcMissing(settings: { cluster: Cluster; rpcUrl: string }): boolean {
  return settings.cluster === "mainnet" && settings.rpcUrl.trim() === "";
}

export function effectiveRpcUrl(cluster: Cluster, cfg: ClusterRpcConfig): string {
  if (cluster === "mainnet") {
    return isMainnetRpcReady(cfg) ? cfg.active.trim() : "";
  }
  if (cfg.active && cfg.urls.includes(cfg.active)) return cfg.active;
  return PUBLIC_RPC_BY_CLUSTER.devnet;
}
