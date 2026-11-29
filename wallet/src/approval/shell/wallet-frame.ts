/**
 * Titles and chrome for a wallet-initiated confirm, distinct from a site sign request.
 * Does not enqueue pending records or paint expected changes.
 */
import type { MessageKey } from "../../shared/i18n";
import type { PendingRecord, WalletAction } from "../../shared/protocol";

const TITLE: Record<WalletAction, MessageKey> = {
  send: "nav.sendApproval",
  shield: "nav.confirmShield",
  unshield: "nav.confirmUnshield",
  privateSend: "nav.confirmPrivateSend",
  register: "nav.confirmRegister",
  merge: "nav.confirmMerge",
};

export function isWalletDrivenPending(p: PendingRecord): boolean {
  return p.kind === "walletSend" && p.origin === "airwave:wallet";
}

export function walletConfirmTitleKey(p: PendingRecord): MessageKey | null {
  if (!isWalletDrivenPending(p) || !p.walletAction) return null;
  return TITLE[p.walletAction];
}
