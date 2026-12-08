/**
 * Starts an in-wallet send by building an unsigned transaction and registering popup pending state.
 * Does not sign, broadcast, or handle dApp-originated sign requests.
 */
import type { BeginSendPayload, ExtensionRequest, ExtensionResponse } from "../../../shared/protocol";
import { respond } from "../../messaging";
import { schedulePendingTimeout } from "../../pending";
import { buildWalletSendTransaction, pendingTimeoutHandlers, resolveHomeTokenRowForSend } from "../../send";
import { openSingleBatchSend } from "../../send/batch-send-stash";
import { requireWalletSendContext } from "../../send/wallet-send-gate";

export async function handleBeginSend(
  req: ExtensionRequest,
  sender: chrome.runtime.MessageSender,
): Promise<ExtensionResponse> {
  const gated = await requireWalletSendContext(req, sender);
  if (!gated.ok) {
    return respond({
      kind: "airwave-ext-res",
      requestId: req.requestId,
      ok: false,
      error: gated.error,
    });
  }
  const payload = req.payload as BeginSendPayload;
  const row = await resolveHomeTokenRowForSend(gated.context.rows, payload.tokenId);
  if (!row) {
    return respond({
      kind: "airwave-ext-res",
      requestId: req.requestId,
      ok: false,
      error: { code: "INVALID_PAYLOAD", message: "Unknown token" },
    });
  }
  const requestId = crypto.randomUUID();
  const built = await buildWalletSendTransaction(
    gated.context.settings,
    gated.context.kp,
    row,
    payload.amountUi,
    payload.recipient,
    requestId,
  );
  if ("code" in built) {
    return respond({
      kind: "airwave-ext-res",
      requestId: req.requestId,
      ok: false,
      error: { code: built.code, message: built.code },
    });
  }
  const opened = openSingleBatchSend(requestId, built.txBytes, {
    signAccountId: gated.context.signAccountId,
    uiHost: gated.context.uiHost,
  });
  if ("code" in opened) {
    return respond({
      kind: "airwave-ext-res",
      requestId: req.requestId,
      ok: false,
      error: {
        code: opened.code,
        message: opened.code === "REQUEST_ID_IN_USE" ? "Request id is already pending" : "Request id is invalid",
      },
    });
  }
  schedulePendingTimeout(requestId, pendingTimeoutHandlers);
  return respond({
    kind: "airwave-ext-res",
    requestId: req.requestId,
    ok: true,
    result: { requestId },
  });
}
