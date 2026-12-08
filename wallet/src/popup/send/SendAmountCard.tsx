/**
 * One amount card shared by token-detail Send, the tokens-tab batch, and Shield.
 * Writes the amount string. Does not submit a transaction.
 */
import type { JSX } from "react";
import type { HomeTokenRow } from "../../shared/home";
import { TokenIcon, TokenTrust } from "../home/HomeTokenList";
import { useT } from "../state/useT";
import { amountForShare, batchSpendableLabel, sliderShare } from "./batch-send-logic";

export function SendAmountCard({
  row,
  slice,
  spendable,
  amount,
  onAmount,
}: {
  row: HomeTokenRow;
  slice: HomeTokenRow;
  spendable: bigint;
  amount: string;
  onAmount: (next: string) => void;
}): JSX.Element {
  const { t } = useT();
  const share = sliderShare(amount, slice, spendable);
  return (
    <section className="batch-send-card">
      <div className="batch-card-top">
        <TokenTrust row={row} />
        <TokenIcon row={row} />
        <div className="token-sym">{row.name || row.symbol}</div>
        <div className="batch-card-balance">{batchSpendableLabel(slice, spendable)}</div>
      </div>
      <div className="batch-card-amount">
        <input
          type="text"
          inputMode="decimal"
          className="token-send-input"
          aria-label={t("send.amount")}
          value={amount}
          onChange={(event) => onAmount(event.target.value)}
        />
        <button type="button" className="send-max-btn" onClick={() => onAmount(amountForShare(spendable, 50, slice))}>
          50%
        </button>
        <button type="button" className="send-max-btn" onClick={() => onAmount(amountForShare(spendable, 100, slice))}>
          {t("send.max")}
        </button>
      </div>
      <div className="batch-card-slider-row">
        <input
          className="batch-card-slider"
          type="range"
          min={0}
          max={100}
          step={1}
          value={share}
          style={{ ["--pct" as string]: String(share) }}
          aria-label={t("send.amount")}
          onChange={(event) => onAmount(amountForShare(spendable, Number(event.target.value), slice))}
        />
        <span className="batch-card-pct">{share}%</span>
      </div>
    </section>
  );
}
