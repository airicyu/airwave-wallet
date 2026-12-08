/**
 * Tokens-tab pick: the home token list in the same order, with a checkbox in front of each row.
 * A row selects. It does not open token detail.
 */
import type { JSX } from "react";
import { useState } from "react";
import { usePopupContext } from "../state/PopupContext";
import { useT } from "../state/useT";
import { useRegisterDock } from "../state/dock";
import { TokenIcon, TokenTrust } from "../home/HomeTokenList";
import { readBatchDraft, writeBatchDraft } from "./batch-send-draft";

export function BatchSendPick(): JSX.Element {
  const { homeTokenRows, navigateTo } = usePopupContext();
  const { t } = useT();
  const initial = readBatchDraft().selectedIds;
  const [selected, setSelected] = useState<string[]>(() => initial.filter((id) => homeTokenRows.some((row) => row.id === id)));

  useRegisterDock({
    label: t("send.batchNext"),
    disabled: selected.length === 0,
    onPrimary: () => {
      const ids = homeTokenRows.map((row) => row.id).filter((id) => selected.includes(id));
      const prev = readBatchDraft();
      const amounts = { ...prev.amounts };
      for (const id of Object.keys(amounts)) {
        if (!ids.includes(id)) delete amounts[id];
      }
      writeBatchDraft({ selectedIds: ids, amounts });
      navigateTo("batch-send");
    },
  });

  const ids = homeTokenRows.map((row) => row.id);
  const allOn = ids.length > 0 && selected.length === ids.length;
  const someOn = selected.length > 0 && !allOn;
  const checkClass = allOn ? "privacy-check on" : someOn ? "privacy-check mixed" : "privacy-check";

  return (
    <div className="batch-send-pick">
      {ids.length > 0 ? (
        <button
          type="button"
          className="batch-select-all"
          aria-checked={allOn ? "true" : someOn ? "mixed" : "false"}
          role="checkbox"
          onClick={() => setSelected(allOn ? [] : ids)}
        >
          <span className={checkClass} />
          {t("send.batchSelectAll")}
        </button>
      ) : null}
      <ul className="batch-send-list">
      {homeTokenRows.map((row) => {
        const on = selected.includes(row.id);
        return (
          <li key={row.id} className="token-block">
            <button
              type="button"
              className="token-card batch-send-pick-row"
              aria-pressed={on}
              onClick={() => {
                setSelected((current) => (current.includes(row.id) ? current.filter((id) => id !== row.id) : [...current, row.id]));
              }}
            >
              <span className={on ? "privacy-check on" : "privacy-check"} />
              <TokenTrust row={row} />
              <TokenIcon row={row} />
              <div className="token-main">
                <div className="token-sym">{row.name || row.symbol}</div>
                <div className="token-qty">
                  {row.uiAmountLabel} {row.symbol}
                </div>
              </div>
              {row.usdLabel ? <div className="token-usd">{row.usdLabel}</div> : null}
            </button>
          </li>
        );
      })}
    </ul>
    </div>
  );
}
