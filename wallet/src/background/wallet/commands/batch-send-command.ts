/**
 * Begins, queues, and cancels an in-wallet batch send.
 * Does not sign. One packed group becomes a walletSend pending. Two or more groups stay a plan until each queue.
 */
import { address } from "@solana/kit";
import type {
  BatchSendGroupLeg,
  BeginBatchSendPayload,
  CancelBatchSendPayload,
  ExtensionRequest,
  ExtensionResponse,
  QueueBatchSendPayload,
} from "../../../shared/protocol";
import { solReserveLamports } from "../../../shared/send";
import { solanaRpcForUrl } from "../../../shared/rpc";
import { respond } from "../../messaging";
import { schedulePendingTimeout } from "../../pending";
import { buildQueuedBatchGroup } from "../../send/batch-send-build";
import {
  batchIsSolvent,
  BATCH_SEND_MAX_TX_BYTES,
  measureWalletSendWireBytes,
  packGroupsByWire,
  positiveAmountLegs,
  sendLegRaw,
  solTransferLamports,
} from "../../send/batch-pack";
import {
  cancelStashedBatchSend,
  openSingleBatchSend,
  openStashedBatchSend,
  queueStashedBatchSend,
} from "../../send/batch-send-stash";
import { pendingTimeoutHandlers } from "../../send/wallet-send-broadcast";
import { compileWalletSendInstructions, prepareWalletSendLeg, resolveHomeTokenRowForSend } from "../../send/wallet-begin-send";
import { requireWalletSendContext } from "../../send/wallet-send-gate";

function fail(req: ExtensionRequest, code: string): ExtensionResponse {
  return respond({
    kind: "airwave-ext-res",
    requestId: req.requestId,
    ok: false,
    error: { code, message: code },
  });
}

function ok(req: ExtensionRequest, result: unknown): ExtensionResponse {
  return respond({ kind: "airwave-ext-res", requestId: req.requestId, ok: true, result });
}

export async function handleBeginBatchSend(
  req: ExtensionRequest,
  sender: chrome.runtime.MessageSender,
): Promise<ExtensionResponse> {
  const gated = await requireWalletSendContext(req, sender);
  if (!gated.ok) return fail(req, gated.error.code);
  const payload = req.payload as BeginBatchSendPayload;
  if (!payload || !Array.isArray(payload.legs) || typeof payload.recipient !== "string") return fail(req, "INVALID_PAYLOAD");
  const withRows = [];
  for (const leg of payload.legs) {
    if (!leg || typeof leg.tokenId !== "string" || typeof leg.amountUi !== "string") return fail(req, "INVALID_PAYLOAD");
    const row = await resolveHomeTokenRowForSend(gated.context.rows, leg.tokenId);
    if (!row) return fail(req, "INVALID_PAYLOAD");
    withRows.push({ tokenId: leg.tokenId, amountUi: leg.amountUi, row });
  }
  const positive = positiveAmountLegs(withRows, (leg) => sendLegRaw(leg.amountUi, leg.row));
  if (positive === "none") return fail(req, "INVALID_PAYLOAD");
  const prepared = [];
  for (const leg of positive) {
    const one = await prepareWalletSendLeg(
      gated.context.settings,
      gated.context.kp,
      leg.row,
      leg.amountUi.trim(),
      payload.recipient,
    );
    if ("code" in one) return fail(req, one.code);
    prepared.push({ leg, ...one });
  }
  const rpc = solanaRpcForUrl(gated.context.settings.rpcUrl);
  const latest = await rpc.getLatestBlockhash({ commitment: "confirmed" }).send();
  const priority = BigInt(gated.context.settings.defaultPriorityFeeLamports);
  const payer = address(gated.context.kp.address);
  const packed = packGroupsByWire(prepared, (group) =>
    measureWalletSendWireBytes(
      payer,
      group.flatMap((item) => item.instructions),
      latest.value.blockhash,
      latest.value.lastValidBlockHeight,
      priority,
    ),
  );
  if ("code" in packed) return fail(req, packed.code);
  const balance = BigInt((await rpc.getBalance(payer, { commitment: "confirmed" }).send()).value);
  if (
    !batchIsSolvent({
      solBalance: balance,
      solTransferLamports: solTransferLamports(prepared.map((item) => ({ row: item.leg.row, amountRaw: item.amountRaw }))),
      groupCount: packed.groups.length,
      missingAtaRentLamports: prepared.reduce((sum, item) => sum + item.missingAtaRent, 0n),
      reserveLamports: solReserveLamports(priority),
    })
  ) {
    return fail(req, "INSUFFICIENT_FUNDS");
  }
  const meta = { signAccountId: gated.context.signAccountId, uiHost: gated.context.uiHost };
  if (packed.groups.length === 1) {
    const requestId = crypto.randomUUID();
    const compiled = await compileWalletSendInstructions(
      gated.context.settings,
      gated.context.kp,
      packed.groups[0]!.flatMap((item) => item.instructions),
      requestId,
    );
    if ("code" in compiled) return fail(req, compiled.code);
    if (compiled.txBytes.length > BATCH_SEND_MAX_TX_BYTES) return fail(req, "INVALID_PAYLOAD");
    const opened = openSingleBatchSend(requestId, compiled.txBytes, meta);
    if ("code" in opened) return fail(req, opened.code);
    schedulePendingTimeout(requestId, pendingTimeoutHandlers);
    return ok(req, opened);
  }
  const groups = packed.groups.map((group) =>
    group.map((item) => ({
      tokenId: item.leg.tokenId,
      symbol: item.leg.row.symbol,
      amountUi: item.leg.amountUi.trim(),
    })),
  ) as [BatchSendGroupLeg[], BatchSendGroupLeg[], ...BatchSendGroupLeg[][]];
  return ok(req, openStashedBatchSend(groups, payload.recipient, meta));
}

export async function handleQueueBatchSend(
  req: ExtensionRequest,
  sender: chrome.runtime.MessageSender,
): Promise<ExtensionResponse> {
  const gated = await requireWalletSendContext(req, sender);
  if (!gated.ok) return fail(req, gated.error.code);
  const payload = req.payload as QueueBatchSendPayload;
  if (!payload || typeof payload.batchId !== "string") return fail(req, "INVALID_PAYLOAD");
  const result = await queueStashedBatchSend(payload.batchId, payload.settledRequestId, (group, recipient, requestId) =>
    buildQueuedBatchGroup(gated.context, group, recipient, requestId),
  );
  if ("code" in result) return fail(req, result.code);
  if (result.kind === "queued") schedulePendingTimeout(result.requestId, pendingTimeoutHandlers);
  return ok(req, result);
}

export async function handleCancelBatchSend(req: ExtensionRequest): Promise<ExtensionResponse> {
  const payload = req.payload as CancelBatchSendPayload;
  if (!payload || typeof payload.batchId !== "string") return fail(req, "INVALID_PAYLOAD");
  const result = cancelStashedBatchSend(payload.batchId);
  if ("code" in result) return fail(req, result.code);
  return ok(req, result);
}
