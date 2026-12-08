/**
 * This file ends a wallet-send pending when the user leaves or rejects. It clears the timeout, the in-memory send state, and the popout bind. If a signature was already broadcast, it reports that the send may have landed. It does not broadcast.
 */
import { cancelPendingTimeout } from "../pending";
import { clearWalletSendState, getWalletSendState } from "./wallet-send-state";
import { getPending, takePending, unbindPopoutByRequest } from "../pending";

export function finishWalletSendUserAbort(
  requestId: string,
  broadcastSettled: (requestId: string, ok: boolean, errorMessage?: string) => void,
): boolean {
  const p = getPending(requestId);
  if (!p || p.kind !== "walletSend") return false;
  cancelPendingTimeout(requestId);
  const ws = getWalletSendState(requestId);
  const broadcast = Boolean(ws.broadcastSig);
  takePending(requestId);
  clearWalletSendState(requestId);
  unbindPopoutByRequest(requestId);
  if (broadcast) {
    broadcastSettled(requestId, false, "BROADCAST_UNCONFIRMED");
  } else {
    broadcastSettled(requestId, false);
  }
  return true;
}
