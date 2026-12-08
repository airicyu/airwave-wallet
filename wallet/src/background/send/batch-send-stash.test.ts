/**
 * Batch-send stash: one group becomes a pending walletSend, and a multi-group plan does not.
 * Does not call resolvePending or sign.
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import type { BatchSendGroupLeg } from "../../shared/protocol/index.ts";
import { getPending, removePending } from "../pending/pending.ts";
import { positiveAmountLegs } from "./batch-pack.ts";
import {
  batchSendIsLive,
  cancelStashedBatchSend,
  clearBatchSends,
  openSingleBatchSend,
  openStashedBatchSend,
  queueStashedBatchSend,
} from "./batch-send-stash.ts";

const meta = { signAccountId: "acct-1", uiHost: "window" as const };

function groups(): [BatchSendGroupLeg[], BatchSendGroupLeg[]] {
  return [
    [{ tokenId: "sol", symbol: "SOL", amountUi: "0.1" }],
    [{ tokenId: "usdc", symbol: "USDC", amountUi: "2" }],
  ];
}

test("one positive leg opens a single walletSend and does not stash", () => {
  clearBatchSends();
  const legs = [
    { tokenId: "sol", amountUi: "0" },
    { tokenId: "usdc", amountUi: "1" },
  ];
  const kept = positiveAmountLegs(legs, (leg) => (leg.amountUi === "0" ? 0n : 1n));
  assert.ok(kept !== "none");
  if (kept === "none") return;
  assert.equal(kept.length, 1);
  const requestId = "batch-single-1";
  removePending(requestId);
  const opened = openSingleBatchSend(requestId, new Uint8Array([1, 2, 3]), meta);
  assert.deepEqual(opened, { kind: "single", requestId });
  const pending = getPending(requestId);
  assert.equal(pending?.kind, "walletSend");
  assert.equal(pending?.walletAction, "send");
  assert.equal(batchSendIsLive(requestId), false);
  removePending(requestId);
  assert.equal(positiveAmountLegs([{ tokenId: "sol", amountUi: "0" }], () => 0n), "none");
});

test("two groups stash a plan and the first queue is idempotent", async () => {
  clearBatchSends();
  const opened = openStashedBatchSend(groups(), "dest", meta);
  assert.equal(opened.kind, "batch");
  assert.equal(getPending(opened.batchId), undefined);
  let builds = 0;
  const first = await queueStashedBatchSend(opened.batchId, undefined, async () => {
    builds += 1;
    return { txBytes: new Uint8Array([9]) };
  });
  assert.equal(builds, 1);
  assert.equal(first.kind, "queued");
  if (first.kind !== "queued") return;
  const pending = getPending(first.requestId);
  assert.equal(pending?.walletAction, "send");
  const second = await queueStashedBatchSend(opened.batchId, undefined, async () => {
    builds += 1;
    return { txBytes: new Uint8Array([8]) };
  });
  assert.equal(builds, 1);
  assert.deepEqual(second, { kind: "queued", requestId: first.requestId });
  removePending(first.requestId);
  clearBatchSends();
});

test("cancel before queue leaves no pending and a later queue is not ready", async () => {
  clearBatchSends();
  const opened = openStashedBatchSend(groups(), "dest", meta);
  const cancelled = cancelStashedBatchSend(opened.batchId);
  assert.deepEqual(cancelled, { sent: 0 });
  assert.deepEqual(cancelStashedBatchSend(opened.batchId), { sent: 0 });
  let builds = 0;
  const queued = await queueStashedBatchSend(opened.batchId, undefined, async () => {
    builds += 1;
    return { txBytes: new Uint8Array([1]) };
  });
  assert.equal(builds, 0);
  assert.deepEqual(queued, { code: "BATCH_NOT_READY" });
  clearBatchSends();
});

test("clearBatchSends drops the plan so a later queue does not insert or sign", async () => {
  clearBatchSends();
  const opened = openStashedBatchSend(groups(), "dest", meta);
  clearBatchSends();
  let builds = 0;
  const queued = await queueStashedBatchSend(opened.batchId, undefined, async () => {
    builds += 1;
    return { txBytes: new Uint8Array([1]) };
  });
  assert.equal(builds, 0);
  assert.deepEqual(queued, { code: "BATCH_NOT_READY" });
  assert.equal(batchSendIsLive(opened.batchId), false);
});
