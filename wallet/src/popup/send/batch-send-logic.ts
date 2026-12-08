/**
 * Amount rules for the tokens-tab batch cards: spendable slice, slider share, and the confirm-row USD.
 * Does not submit a transaction or read chrome.storage.
 */
import { isCombinedAccount } from "../../shared/accounts";
import { formatUsdLabel, NATIVE_SOL_ID, type HomeTokenRow } from "../../shared/home";
import { amountUiToRaw, formatSendAmountUiFromRaw, parseSendAmountUiToRaw, solReserveLamports, tokenBalanceRawFromRow } from "../../shared/send";
import type { State } from "../types";

export function batchLegRaw(amountUi: string, row: HomeTokenRow): bigint | null {
  const trimmed = amountUi.trim();
  if (!trimmed) return null;
  const positive = parseSendAmountUiToRaw(trimmed, row);
  if (positive != null) return positive;
  if (amountUiToRaw(trimmed, row.decimals) === 0n) return 0n;
  return null;
}

export function batchSpendableRaw(slice: HomeTokenRow, state: State): bigint {
  const raw = tokenBalanceRawFromRow(slice);
  if (raw == null) return 0n;
  if (slice.id !== NATIVE_SOL_ID) return raw;
  const reserve = solReserveLamports(BigInt(state.settings.defaultPriorityFeeLamports));
  if (raw <= reserve) return 0n;
  return raw - reserve;
}

export function batchSpendableLabel(slice: HomeTokenRow, spendable: bigint): string {
  return `${formatSendAmountUiFromRaw(spendable, slice)} ${slice.symbol}`;
}

export function amountForShare(spendable: bigint, percent: number, slice: HomeTokenRow): string {
  const pct = Math.max(0, Math.min(100, Math.round(percent)));
  return formatSendAmountUiFromRaw((spendable * BigInt(pct)) / 100n, slice);
}

export function sliderShare(amountUi: string, slice: HomeTokenRow, spendable: bigint): number {
  if (spendable <= 0n) return 0;
  const raw = batchLegRaw(amountUi, slice);
  if (raw == null || raw <= 0n) return 0;
  const pct = Number((raw * 100n + spendable / 2n) / spendable);
  if (!Number.isFinite(pct)) return 0;
  return Math.max(0, Math.min(100, pct));
}

export function confirmLegUsd(row: HomeTokenRow, amountUi: string, state: State): string | null {
  const active = state.accounts.find((account) => account.id === state.activeAccountId);
  if (active && isCombinedAccount(active)) return null;
  if (row.usdTotal == null || !Number.isFinite(row.usdTotal)) return null;
  const sent = batchLegRaw(amountUi, row);
  const balance = tokenBalanceRawFromRow(row);
  if (sent == null || sent <= 0n || balance == null || balance <= 0n) return null;
  const ratio = Number((sent * 1_000_000n) / balance) / 1_000_000;
  return formatUsdLabel(row.usdTotal * ratio);
}
