/**
 * Shared unlock, account, sign-role, and RPC checks for in-wallet send commands.
 * Does not build a transaction or insert a pending record.
 */
import type { ExtensionRequest } from "../../shared/protocol";
import { getExposedPublicKey, resolvePubkey } from "../../shared/accounts";
import type { HomeTokenRow } from "../../shared/home";
import { jsonRpcMissing, type Settings } from "../../shared/protocol";
import type { LoadedAccountKeys } from "../../shared/vault";
import { walletShellSurfaceFromHref } from "../../shared/shell";
import { getHomeTokensForOwners } from "../home-tokens";
import { getActiveAccountMeta, loadedAccountForAccountId, signGateError } from "../session";
import * as session from "../session";
import { readAccounts, readSettings } from "../storage";

export type WalletSendGateError = { code: string; message: string };

export type WalletSendContext = {
  signAccountId: string;
  settings: Settings;
  kp: LoadedAccountKeys;
  uiHost: "window" | "sidebar";
  rows: HomeTokenRow[];
};

function uiHostFromSender(sender: chrome.runtime.MessageSender): "window" | "sidebar" {
  const url = sender.url ?? sender.tab?.url ?? "";
  const surface = walletShellSurfaceFromHref(url);
  return surface === "sidebar" ? "sidebar" : "window";
}

export async function requireWalletSendContext(
  _req: ExtensionRequest,
  sender: chrome.runtime.MessageSender,
): Promise<{ ok: true; context: WalletSendContext } | { ok: false; error: WalletSendGateError }> {
  if (!session.isUnlocked()) {
    return { ok: false, error: { code: "WALLET_LOCKED", message: "Unlock wallet in extension popup" } };
  }
  const active = await getActiveAccountMeta();
  if (!active) {
    return { ok: false, error: { code: "NO_ACCOUNT", message: "No active account" } };
  }
  const gateErr = await signGateError();
  if (gateErr) {
    return { ok: false, error: { code: gateErr.code, message: gateErr.message } };
  }
  const accounts = await readAccounts();
  const secrets = session.getVaultSecrets()?.secrets;
  const gatePubkey = getExposedPublicKey(active);
  const resolved = resolvePubkey(accounts, secrets, gatePubkey);
  if (resolved.role !== "signing") {
    return { ok: false, error: { code: "ACCOUNT_READ_ONLY", message: "Read-only account cannot send" } };
  }
  const settings = await readSettings();
  if (jsonRpcMissing(settings)) {
    return { ok: false, error: { code: "MAINNET_RPC_UNSET", message: "Mainnet RPC is not set" } };
  }
  const kp = await loadedAccountForAccountId(resolved.accountId);
  if (!kp) {
    return { ok: false, error: { code: "WALLET_LOCKED", message: "Unlock wallet in extension popup" } };
  }
  const { rows } = await getHomeTokensForOwners([gatePubkey], settings);
  return {
    ok: true,
    context: {
      signAccountId: resolved.accountId,
      settings,
      kp,
      uiHost: uiHostFromSender(sender),
      rows,
    },
  };
}
