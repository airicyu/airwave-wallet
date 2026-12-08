/**
 * Popup memory for a multi-transaction send: the confirm plan, then the approval session after the first queue.
 * Does not store wire bytes or write chrome.storage.
 */
import type { BatchSendGroupLeg } from "../../shared/protocol";

export type BatchSendPlan = {
  batchId: string;
  groupCount: number;
  groups: BatchSendGroupLeg[][];
  recipient: string;
  recipientField: string;
  fromBook: boolean;
};

type BatchSession = {
  batchId: string;
  sent: number;
  groupCount: number;
};

let plan: BatchSendPlan | null = null;
let session: BatchSession | null = null;
let wave = 0;
const seenBroadcast = new Set<string>();

export function noteBatchBroadcast(requestId: string): void {
  seenBroadcast.add(requestId);
}

export function batchRequestBroadcast(requestId: string): boolean {
  return seenBroadcast.has(requestId);
}

export function holdBatchPlan(next: BatchSendPlan): void {
  plan = next;
  session = null;
}

export function readBatchPlan(): BatchSendPlan | null {
  return plan;
}

export function activateBatchSession(): BatchSession | null {
  if (!plan) return null;
  session = { batchId: plan.batchId, sent: 0, groupCount: plan.groupCount };
  return session;
}

export function readBatchSession(): BatchSession | null {
  return session;
}

export function setBatchSessionSent(sent: number): void {
  if (!session) return;
  session = { ...session, sent };
}

export function heldBatchId(): string | null {
  return session?.batchId ?? plan?.batchId ?? null;
}

export function batchWave(): number {
  return wave;
}

export function clearBatchSendPopup(): void {
  plan = null;
  session = null;
  seenBroadcast.clear();
  wave += 1;
}
