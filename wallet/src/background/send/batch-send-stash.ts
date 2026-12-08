/**
 * Holds a multi-transaction send plan in service-worker memory and inserts one walletSend pending at a time.
 * Does not sign, broadcast, or keep wire bytes on the plan.
 */
import type { BatchSendGroupLeg, QueueBatchSendResult, UiHost } from "../../shared/protocol";
import { addPending, getPending, pendingInsertError } from "../pending";

export type BatchSendInsertMeta = {
  signAccountId: string;
  uiHost: UiHost;
};

type LiveBatch = {
  groups: BatchSendGroupLeg[][];
  recipient: string;
  nextIndex: number;
  broadcast: number;
  phase: "confirm" | "queued" | "done";
  requestId?: string;
  meta: BatchSendInsertMeta;
};

const live = new Map<string, LiveBatch>();
const receipts = new Map<string, number>();
const settledResults = new Map<string, QueueBatchSendResult>();

export function clearBatchSends(): void {
  live.clear();
  receipts.clear();
  settledResults.clear();
}

export function batchSendIsLive(batchId: string): boolean {
  return live.has(batchId);
}

function insertWalletSend(requestId: string, txBytes: Uint8Array, meta: BatchSendInsertMeta): boolean {
  return addPending(requestId, {
    kind: "walletSend",
    tabId: 0,
    frameId: 0,
    origin: "airwave:wallet",
    payload: { transaction: Array.from(txBytes) },
    createdAt: Date.now(),
    signAccountId: meta.signAccountId,
    walletAction: "send",
    uiHost: meta.uiHost === "sidebar" ? "sidebar" : "window",
  });
}

export function openSingleBatchSend(
  requestId: string,
  txBytes: Uint8Array,
  meta: BatchSendInsertMeta,
): { kind: "single"; requestId: string } | { code: string } {
  if (!insertWalletSend(requestId, txBytes, meta)) {
    return { code: pendingInsertError(requestId) };
  }
  return { kind: "single", requestId };
}

export function openStashedBatchSend(
  groups: [BatchSendGroupLeg[], BatchSendGroupLeg[], ...BatchSendGroupLeg[][]],
  recipient: string,
  meta: BatchSendInsertMeta,
): { kind: "batch"; batchId: string; groups: typeof groups } {
  const batchId = crypto.randomUUID();
  live.set(batchId, {
    groups,
    recipient,
    nextIndex: 0,
    broadcast: 0,
    phase: "confirm",
    meta,
  });
  return { kind: "batch", batchId, groups };
}

export async function queueStashedBatchSend(
  batchId: string,
  settledRequestId: string | undefined,
  build: (group: BatchSendGroupLeg[], recipient: string, requestId: string) => Promise<{ txBytes: Uint8Array } | { code: string }>,
): Promise<QueueBatchSendResult | { code: string }> {
  if (settledRequestId && settledResults.has(settledRequestId)) {
    return settledResults.get(settledRequestId)!;
  }
  const rec = live.get(batchId);
  if (!rec) return { code: "BATCH_NOT_READY" };
  if (rec.phase === "done") return { kind: "done", sent: rec.broadcast };
  if (rec.phase === "queued" && rec.requestId && getPending(rec.requestId) && !settledRequestId) {
    return { kind: "queued", requestId: rec.requestId };
  }
  if (rec.phase === "queued" && settledRequestId && settledRequestId !== rec.requestId) {
    return { code: "BATCH_NOT_READY" };
  }
  if (rec.phase === "queued" && !settledRequestId) return { code: "BATCH_NOT_READY" };
  if (rec.nextIndex >= rec.groups.length) {
    const done: QueueBatchSendResult = { kind: "done", sent: rec.broadcast };
    rec.phase = "done";
    if (settledRequestId) settledResults.set(settledRequestId, done);
    return done;
  }
  const requestId = crypto.randomUUID();
  const built = await build(rec.groups[rec.nextIndex]!, rec.recipient, requestId);
  if ("code" in built) return built;
  if (!insertWalletSend(requestId, built.txBytes, rec.meta)) {
    return { code: pendingInsertError(requestId) };
  }
  rec.phase = "queued";
  rec.requestId = requestId;
  rec.nextIndex += 1;
  const queued: QueueBatchSendResult = { kind: "queued", requestId };
  if (settledRequestId) settledResults.set(settledRequestId, queued);
  return queued;
}

export function cancelStashedBatchSend(batchId: string): { sent: number } | { code: "BATCH_NOT_READY" } {
  if (receipts.has(batchId) && !live.has(batchId)) {
    return { sent: receipts.get(batchId)! };
  }
  const rec = live.get(batchId);
  if (!rec) return { code: "BATCH_NOT_READY" };
  const sent = rec.broadcast;
  live.delete(batchId);
  receipts.set(batchId, sent);
  return { sent };
}

export function noteBatchSendSettled(requestId: string): void {
  for (const rec of live.values()) {
    if (rec.phase !== "queued" || rec.requestId !== requestId) continue;
    rec.broadcast += 1;
    if (rec.nextIndex >= rec.groups.length) rec.phase = "done";
    return;
  }
}
