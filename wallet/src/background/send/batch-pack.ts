/**
 * Splits in-wallet send legs into version-1 transactions that stay within the wire-size cap, and checks the SOL budget for that split.
 * Does not sign, insert pending records, or choose which popup screen opens.
 */
import {
  appendTransactionMessageInstructions,
  compileTransaction,
  createTransactionMessage,
  pipe,
  setTransactionMessageComputeUnitLimit,
  setTransactionMessageFeePayer,
  setTransactionMessageLifetimeUsingBlockhash,
  setTransactionMessageLoadedAccountsDataSizeLimit,
  setTransactionMessagePriorityFeeLamports,
  type Address,
  type Blockhash,
} from "@solana/kit";
import type { Instruction } from "@solana/instructions";
import { NATIVE_SOL_ID, type HomeTokenRow } from "../../shared/home";
import { amountUiToRaw, parseSendAmountUiToRaw } from "../../shared/send";
import { encodeWireTransaction } from "../../shared/tx";
import {
  V1_PROVISIONAL_CU_LIMIT,
  V1_PROVISIONAL_LOADED_ACCOUNTS_DATA_SIZE,
} from "../simulate/v1-config-tx";

export const BATCH_SEND_MAX_TX_BYTES = 1232;

export type BatchPackMeasure<T> = (group: T[]) => number;

export function packGroupsByWire<T>(
  legs: T[],
  measure: BatchPackMeasure<T>,
  maxBytes = BATCH_SEND_MAX_TX_BYTES,
): { groups: T[][] } | { code: "INVALID_PAYLOAD" } {
  const groups: T[][] = [];
  let current: T[] = [];
  for (const leg of legs) {
    const trial = [...current, leg];
    const trialBytes = measure(trial);
    if (current.length > 0 && trialBytes > maxBytes) {
      groups.push(current);
      if (measure([leg]) > maxBytes) return { code: "INVALID_PAYLOAD" };
      current = [leg];
      continue;
    }
    if (trialBytes > maxBytes) return { code: "INVALID_PAYLOAD" };
    current = trial;
  }
  if (current.length > 0) groups.push(current);
  return { groups };
}

export function measureWalletSendWireBytes(
  feePayer: Address,
  instructions: Instruction[],
  blockhash: Blockhash,
  lastValidBlockHeight: bigint,
  priorityFeeLamports: bigint,
): number {
  const txMessage = pipe(
    createTransactionMessage({ version: 1 }),
    (m) => setTransactionMessageFeePayer(feePayer, m),
    (m) =>
      setTransactionMessageLifetimeUsingBlockhash({ blockhash, lastValidBlockHeight }, m),
    (m) => appendTransactionMessageInstructions(instructions, m),
    (m) => setTransactionMessageComputeUnitLimit(V1_PROVISIONAL_CU_LIMIT, m),
    (m) => setTransactionMessageLoadedAccountsDataSizeLimit(V1_PROVISIONAL_LOADED_ACCOUNTS_DATA_SIZE, m),
    (m) => setTransactionMessagePriorityFeeLamports(priorityFeeLamports, m),
  );
  return encodeWireTransaction(compileTransaction(txMessage)).length;
}

export function batchIsSolvent(input: {
  solBalance: bigint;
  solTransferLamports: bigint;
  groupCount: number;
  missingAtaRentLamports: bigint;
  reserveLamports: bigint;
}): boolean {
  if (input.groupCount < 1) return false;
  const need =
    input.solTransferLamports +
    input.reserveLamports * BigInt(input.groupCount) +
    input.missingAtaRentLamports;
  return input.solBalance >= need;
}

export function positiveAmountLegs<T extends { amountUi: string }>(
  legs: T[],
  rawOf: (leg: T) => bigint | null,
): T[] | "none" {
  const kept: T[] = [];
  for (const leg of legs) {
    const raw = rawOf(leg);
    if (raw == null || raw <= 0n) continue;
    kept.push(leg);
  }
  if (kept.length === 0) return "none";
  return kept;
}

export function sendLegRaw(amountUi: string, row: HomeTokenRow): bigint | null {
  const trimmed = amountUi.trim();
  if (!trimmed) return null;
  const positive = parseSendAmountUiToRaw(trimmed, row);
  if (positive != null) return positive;
  const raw = amountUiToRaw(trimmed, row.decimals);
  if (raw === 0n) return 0n;
  return null;
}

export function solTransferLamports(
  legs: { row: HomeTokenRow; amountRaw: bigint }[],
): bigint {
  let sum = 0n;
  for (const leg of legs) {
    if (leg.row.id === NATIVE_SOL_ID) sum += leg.amountRaw;
  }
  return sum;
}
