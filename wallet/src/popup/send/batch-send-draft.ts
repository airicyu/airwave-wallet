/**
 * Popup memory for the tokens-tab batch send draft: selected ids, amount strings, and one recipient.
 * Does not write chrome.storage or build a transaction.
 */
type BatchDraft = {
  selectedIds: string[];
  amounts: Record<string, string>;
  recipient: string;
  label: string;
};

const empty: BatchDraft = { selectedIds: [], amounts: {}, recipient: "", label: "" };
let draft: BatchDraft = { ...empty, amounts: {} };
let pickFromBatch = false;
let addressPickLive = false;
let formError = "";

export function setBatchFormError(message: string): void {
  formError = message;
}

export function takeBatchFormError(): string {
  const message = formError;
  formError = "";
  return message;
}

export function readBatchDraft(): BatchDraft {
  return { ...draft, selectedIds: [...draft.selectedIds], amounts: { ...draft.amounts } };
}

export function writeBatchDraft(next: Partial<BatchDraft>): void {
  draft = {
    selectedIds: next.selectedIds ?? draft.selectedIds,
    amounts: next.amounts ?? draft.amounts,
    recipient: next.recipient ?? draft.recipient,
    label: next.label ?? draft.label,
  };
}

export function clearBatchDraft(): void {
  draft = { selectedIds: [], amounts: {}, recipient: "", label: "" };
  addressPickLive = false;
}

/** Drop amount strings when the amount screen returns to the pick. Keeps the selection and recipient. */
export function clearBatchAmounts(): void {
  draft = { ...draft, amounts: {} };
  formError = "";
}

export function markBatchSendPick(): void {
  pickFromBatch = true;
  addressPickLive = true;
}

export function consumeBatchSendPick(): boolean {
  const value = pickFromBatch;
  pickFromBatch = false;
  return value;
}

export function batchAddressPickLive(): boolean {
  return addressPickLive;
}

export function clearBatchAddressPick(): void {
  addressPickLive = false;
}
