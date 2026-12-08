/**
 * Confirm screen for a batch that needs more than one transaction.
 * Confirm queues only the first group. Reject, Back, and leaving this screen sign nothing.
 */
import type { JSX } from "react";
import { useEffect, useState } from "react";
import { messageForErrorCode } from "../../shared/i18n";
import { sendExtensionRequest, type QueueBatchSendResult } from "../../shared/protocol";
import { TokenIcon, TokenTrust } from "../home/HomeTokenList";
import { syncWalletSendAbortId } from "../approval/ApprovalHost";
import { usePopupContext } from "../state/PopupContext";
import { useRegisterDock } from "../state/dock";
import { useT } from "../state/useT";
import type { State } from "../types";
import { setBatchFormError } from "./batch-send-draft";
import { confirmLegUsd } from "./batch-send-logic";
import { activateBatchSession, clearBatchSendPopup, readBatchPlan } from "./batch-send-session";
import { ResolvedRecipientLine } from "./ResolvedRecipientLine";

export function BatchSendConfirm({ wallet }: { wallet: State }): JSX.Element {
  const { homeTokenRows, navigateTo, setActiveWalletSendRequestId, setBackOverride } = usePopupContext();
  const { t, locale } = useT();
  const plan = readBatchPlan();
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setBackOverride(() => {
      const current = readBatchPlan();
      if (current) void sendExtensionRequest("wallet.cancelBatchSend", { batchId: current.batchId });
      clearBatchSendPopup();
      navigateTo("batch-send");
      return true;
    });
    return () => setBackOverride(null);
  }, [navigateTo, setBackOverride]);

  useRegisterDock(
    plan
      ? {
          label: t("send.confirm"),
          disabled: busy,
          busy,
          secondaryLabel: t("approval.reject"),
          onSecondary: () => {
            void sendExtensionRequest("wallet.cancelBatchSend", { batchId: plan.batchId });
            clearBatchSendPopup();
            navigateTo("batch-send");
          },
          onPrimary: async () => {
            setBusy(true);
            const res = await sendExtensionRequest("wallet.queueBatchSend", { batchId: plan.batchId });
            if (!res.ok || (res.result as QueueBatchSendResult).kind !== "queued") {
              void sendExtensionRequest("wallet.cancelBatchSend", { batchId: plan.batchId });
              clearBatchSendPopup();
              setBatchFormError(messageForErrorCode(locale, res.ok ? "INVALID_PAYLOAD" : (res.error?.code ?? "INVALID_PAYLOAD")));
              setBusy(false);
              navigateTo("batch-send");
              return;
            }
            const queued = res.result as QueueBatchSendResult;
            if (queued.kind !== "queued") return;
            activateBatchSession();
            setActiveWalletSendRequestId(queued.requestId);
            syncWalletSendAbortId(queued.requestId);
            navigateTo("send-approval");
          },
        }
      : null,
  );

  if (!plan) return <p className="muted">{t("error.tokenNotFound")}</p>;

  return (
    <div className="batch-send-confirm">
      <ResolvedRecipientLine address={plan.recipient} fromBook={plan.fromBook} />
      <div className="batch-confirm-groups">
        {plan.groups.map((group, index) => (
          <ul key={index} className="batch-send-list">
            {group.map((leg) => {
              const row = homeTokenRows.find((item) => item.id === leg.tokenId);
              const usd = row ? confirmLegUsd(row, leg.amountUi, wallet) : null;
              return (
                <li key={leg.tokenId} className="token-block">
                  <div className="token-card">
                    {row ? <TokenTrust row={row} /> : null}
                    {row ? <TokenIcon row={row} /> : null}
                    <div className="token-main">
                      <div className="token-sym">{row?.name || row?.symbol || leg.symbol}</div>
                      <div className="token-qty">
                        {leg.amountUi} {leg.symbol}
                      </div>
                    </div>
                    {usd ? <div className="token-usd">{usd}</div> : null}
                  </div>
                </li>
              );
            })}
          </ul>
        ))}
      </div>
    </div>
  );
}
