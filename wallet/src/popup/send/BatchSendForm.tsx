/**
 * Amount screen for a tokens-tab batch: one recipient above one card per selected token.
 * Does not sign. One positive amount uses wallet.beginSend. Two or more use wallet.beginBatchSend.
 */
import type { JSX } from "react";
import { useCallback, useState } from "react";
import { homeTokenRowForSendBalance } from "../../shared/send";
import { messageForErrorCode } from "../../shared/i18n";
import { sendExtensionRequest, type BeginBatchSendResult } from "../../shared/protocol";
import { recipientMatchesAddressBook } from "../../shared/sns/sns-name";
import { IconBook } from "../components/StrokeIcon";
import { syncWalletSendAbortId } from "../approval/ApprovalHost";
import { usePopupContext } from "../state/PopupContext";
import { useRegisterDock } from "../state/dock";
import { useT } from "../state/useT";
import type { State } from "../types";
import { markBatchSendPick, readBatchDraft, takeBatchFormError, writeBatchDraft } from "./batch-send-draft";
import {
  amountForShare,
  batchLegRaw,
  batchSpendableRaw,
} from "./batch-send-logic";
import { holdBatchPlan } from "./batch-send-session";
import { ResolvedRecipientLine } from "./ResolvedRecipientLine";
import { SendAmountCard } from "./SendAmountCard";
import { beginTokenSend } from "./send-logic";
import { useResolvedRecipient } from "./use-resolved-recipient";

export function BatchSendForm({ wallet }: { wallet: State }): JSX.Element {
  const { homeTokenRows, navigateTo, setActiveWalletSendRequestId } = usePopupContext();
  const { t, locale } = useT();
  const initial = readBatchDraft();
  const active = wallet.accounts.find((account) => account.id === wallet.activeAccountId);
  const [amounts, setAmounts] = useState<Record<string, string>>(() => {
    const next = { ...initial.amounts };
    let filled = false;
    for (const row of homeTokenRows) {
      if (!initial.selectedIds.includes(row.id)) continue;
      if (Object.prototype.hasOwnProperty.call(initial.amounts, row.id)) continue;
      const slice = active ? homeTokenRowForSendBalance(row, active) : row;
      next[row.id] = amountForShare(batchSpendableRaw(slice, wallet), 100, slice);
      filled = true;
    }
    if (filled) writeBatchDraft({ amounts: next });
    return next;
  });
  const [recipient, setRecipient] = useState(initial.recipient);
  const [pickedLabel, setPickedLabel] = useState(initial.label);
  const [formError, setFormError] = useState(() => takeBatchFormError());
  const [busy, setBusy] = useState(false);
  const fromBook = recipientMatchesAddressBook(recipient, wallet.addressBook) || pickedLabel.length > 0;
  const { address: resolvedAddress, confirmForSubmit } = useResolvedRecipient(recipient);
  const selected = homeTokenRows.filter((row) => initial.selectedIds.includes(row.id));

  const writeAmount = (tokenId: string, next: string) => {
    const amountsNext = { ...amounts, [tokenId]: next };
    setAmounts(amountsNext);
    writeBatchDraft({ amounts: amountsNext });
  };

  const onPrimary = useCallback(async () => {
    setFormError("");
    const positive: { tokenId: string; amountUi: string }[] = [];
    for (const row of selected) {
      const slice = active ? homeTokenRowForSendBalance(row, active) : row;
      const amountUi = (amounts[row.id] ?? "").trim();
      const raw = batchLegRaw(amountUi, slice);
      if (raw == null || raw === 0n) continue;
      const spendable = batchSpendableRaw(slice, wallet);
      if (raw > spendable) {
        setFormError(messageForErrorCode(locale, "INSUFFICIENT_FUNDS"));
        return;
      }
      positive.push({ tokenId: row.id, amountUi });
    }
    if (positive.length === 0) {
      setFormError(messageForErrorCode(locale, "INVALID_PAYLOAD"));
      return;
    }
    const resolved = await confirmForSubmit();
    if (!resolved) return;
    setBusy(true);
    try {
      if (positive.length === 1) {
        const only = positive[0]!;
        const began = await beginTokenSend({
          tokenId: only.tokenId,
          amountUi: only.amountUi,
          recipient: resolved,
          locale,
        });
        if (!began.ok) {
          setFormError(began.error);
          return;
        }
        setActiveWalletSendRequestId(began.requestId);
        syncWalletSendAbortId(began.requestId);
        navigateTo("send-approval");
        return;
      }
      const res = await sendExtensionRequest("wallet.beginBatchSend", { legs: positive, recipient: resolved });
      if (!res.ok) {
        setFormError(messageForErrorCode(locale, res.error?.code ?? "INVALID_PAYLOAD") || res.error?.message || "");
        return;
      }
      const body = res.result as BeginBatchSendResult;
      if (body.kind === "single") {
        setActiveWalletSendRequestId(body.requestId);
        syncWalletSendAbortId(body.requestId);
        navigateTo("send-approval");
        return;
      }
      holdBatchPlan({
        batchId: body.batchId,
        groupCount: body.groups.length,
        groups: body.groups,
        recipient: resolved,
        recipientField: recipient,
        fromBook,
      });
      navigateTo("batch-send-confirm");
    } finally {
      setBusy(false);
    }
  }, [active, amounts, confirmForSubmit, fromBook, locale, navigateTo, recipient, selected, setActiveWalletSendRequestId, wallet]);

  useRegisterDock({
    label: t("send.confirm"),
    disabled: busy || resolvedAddress == null,
    busy,
    onPrimary,
  });

  return (
    <div className="batch-send-form">
      <div className="token-send-recipient">
        <label className="field-label" htmlFor="batch-recipient">
          {t("send.recipient")}
        </label>
        <div className="send-recipient-line">
          <input
            type="text"
            id="batch-recipient"
            className="token-send-input mono"
            autoComplete="off"
            spellCheck={false}
            placeholder={t("send.recipientPlaceholder")}
            value={recipient}
            onChange={(event) => {
              setRecipient(event.target.value);
              setPickedLabel("");
              writeBatchDraft({ recipient: event.target.value, label: "" });
            }}
          />
          <button
            type="button"
            className="icon-btn"
            title={t("addressCards.open")}
            aria-label={t("addressCards.open")}
            onClick={() => {
              writeBatchDraft({ recipient, label: pickedLabel });
              markBatchSendPick();
              navigateTo("send-pick");
            }}
          >
            <IconBook />
          </button>
        </div>
        <ResolvedRecipientLine address={resolvedAddress} fromBook={fromBook} />
      </div>
      <div className="batch-send-cards">
        {selected.map((row) => {
          const slice = active ? homeTokenRowForSendBalance(row, active) : row;
          const spendable = batchSpendableRaw(slice, wallet);
          const amount = amounts[row.id] ?? "";
          return (
            <SendAmountCard
              key={row.id}
              row={row}
              slice={slice}
              spendable={spendable}
              amount={amount}
              onAmount={(next) => writeAmount(row.id, next)}
            />
          );
        })}
      </div>
      <p className="error" hidden={!formError}>
        {formError}
      </p>
    </div>
  );
}
