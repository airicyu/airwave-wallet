/**
 * In-popup token send form: recipient, then the same amount card as batch send.
 * Does not build or sign the transaction.
 */
import type { JSX } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { messageForErrorCode } from "../../shared/i18n";
import { homeTokenRowForSendBalance } from "../../shared/send";
import { recipientMatchesAddressBook } from "../../shared/sns/sns-name";
import { IconBook } from "../components/StrokeIcon";
import { syncWalletSendAbortId } from "../approval/ApprovalHost";
import { usePopupContext } from "../state/PopupContext";
import { useRegisterDock } from "../state/dock";
import { useT } from "../state/useT";
import type { State } from "../types";
import { amountForShare, batchSpendableRaw } from "./batch-send-logic";
import { ResolvedRecipientLine } from "./ResolvedRecipientLine";
import { SendAmountCard } from "./SendAmountCard";
import { beginTokenSend, findTokenRowById, sendFormValid } from "./send-logic";
import { patchSendDraft, readSendDraft } from "./send-draft";
import { useResolvedRecipient } from "./use-resolved-recipient";

export function TokenSendForm({ wallet }: { wallet: State }): JSX.Element {
  const {
    detailTokenId,
    homeTokenRows,
    pendingSendFormError,
    consumePendingSendFormError,
    setActiveWalletSendRequestId,
    navigateTo,
  } = usePopupContext();
  const { t, locale } = useT();
  const initial = readSendDraft();
  const rawRow = detailTokenId ? findTokenRowById(homeTokenRows, detailTokenId) : undefined;
  const active = wallet.accounts.find((account) => account.id === wallet.activeAccountId);
  const slice = rawRow && active ? homeTokenRowForSendBalance(rawRow, active) : rawRow;
  const spendable = slice ? batchSpendableRaw(slice, wallet) : 0n;
  const [amount, setAmount] = useState(() => {
    if (initial.amount.trim() !== "" || !slice) return initial.amount;
    const next = amountForShare(spendable, 100, slice);
    patchSendDraft({ amount: next });
    return next;
  });
  const [recipient, setRecipient] = useState(initial.recipient);
  const [pickedLabel, setPickedLabel] = useState(initial.label);
  const [formError, setFormError] = useState("");
  const seeded = useRef(initial.amount.trim() !== "" || slice != null);

  useEffect(() => {
    if (seeded.current || !slice) return;
    seeded.current = true;
    const next = amountForShare(batchSpendableRaw(slice, wallet), 100, slice);
    setAmount(next);
    patchSendDraft({ amount: next });
  }, [slice, wallet]);

  useEffect(() => {
    if (!pendingSendFormError) return;
    setFormError(messageForErrorCode(locale, pendingSendFormError) || pendingSendFormError);
    consumePendingSendFormError();
  }, [pendingSendFormError, consumePendingSendFormError, locale]);

  const fromBook = recipientMatchesAddressBook(recipient, wallet.addressBook) || pickedLabel.length > 0;
  const { address: resolvedAddress, confirmForSubmit } = useResolvedRecipient(recipient);
  const valid = sendFormValid({
    state: wallet,
    rows: homeTokenRows,
    detailTokenId,
    amount,
    recipient: resolvedAddress ?? "",
  });

  const writeAmount = (next: string) => {
    setAmount(next);
    patchSendDraft({ amount: next });
  };

  const onPrimary = useCallback(async () => {
    if (!detailTokenId) return;
    setFormError("");
    if (
      !sendFormValid({
        state: wallet,
        rows: homeTokenRows,
        detailTokenId,
        amount,
        recipient: resolvedAddress ?? "",
      })
    ) {
      return;
    }
    const nextRecipient = await confirmForSubmit();
    if (!nextRecipient) return;
    const res = await beginTokenSend({
      tokenId: detailTokenId,
      amountUi: amount.trim(),
      recipient: nextRecipient,
      locale,
    });
    if (!res.ok) {
      setFormError(res.error);
      return;
    }
    setActiveWalletSendRequestId(res.requestId);
    syncWalletSendAbortId(res.requestId);
    navigateTo("send-approval");
  }, [amount, confirmForSubmit, detailTokenId, homeTokenRows, wallet, locale, setActiveWalletSendRequestId, navigateTo]);

  useRegisterDock({
    label: t("send.confirm"),
    disabled: !wallet || !valid,
    onPrimary,
  });

  return (
    <div className="token-send-form batch-send-form">
      <div className="token-send-recipient">
        <label className="field-label" htmlFor="send-recipient">
          {t("send.recipient")}
        </label>
        <div className="send-recipient-line">
          <input
            type="text"
            id="send-recipient"
            className="token-send-input mono"
            autoComplete="off"
            spellCheck={false}
            placeholder={t("send.recipientPlaceholder")}
            value={recipient}
            onChange={(event) => {
              setRecipient(event.target.value);
              setPickedLabel("");
              patchSendDraft({ recipient: event.target.value, label: "" });
            }}
          />
          <button
            type="button"
            className="icon-btn"
            title={t("addressCards.open")}
            aria-label={t("addressCards.open")}
            onClick={() => navigateTo("send-pick")}
          >
            <IconBook />
          </button>
        </div>
        <ResolvedRecipientLine address={resolvedAddress} fromBook={fromBook} />
      </div>
      {rawRow && slice ? (
        <SendAmountCard row={rawRow} slice={slice} spendable={spendable} amount={amount} onAmount={writeAmount} />
      ) : null}
      <p id="send-form-error" className="error" hidden={!formError}>
        {formError}
      </p>
    </div>
  );
}
