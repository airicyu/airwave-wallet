/**
 * Hosts the shared approval shell for a wallet send opened inside the popup or sidebar.
 * Reject and success return to the form that started the request.
 * Leaving the approval view aborts that pending request once.
 *
 * Privacy flows mark a one-shot flag before opening this host. Reject and success read that flag to choose Shield, Unshield, Send, Merge, or the private-balance tab. A public send has no flag and returns to token send. A merge of more than 52 notes confirms on its own screen and is not finished here.
 */
import type { JSX } from "react";
import { memo, useEffect } from "react";
import { ApprovalShell } from "../../approval/ApprovalShell";
import { sendExtensionRequest } from "../../shared/protocol";
import { consumeUnshieldApproval } from "../privacy/unshield-draft";
import { consumeMergeApproval } from "../privacy/merge-draft";
import { consumeShieldApproval } from "../privacy/shield-approval";
import { consumePrivateSendApproval } from "../privacy/private-send-draft";
import { consumeRegisterFrom, returnToPrivateTab } from "../privacy/register-return";
import type { UiHost } from "../../shared/protocol";
import { walletShellSurfaceFromHref } from "../../shared/shell";
import { usePopupContext } from "../state/PopupContext";
import { takeRejectBroadcast } from "../../approval/shell/flow";
import { clearBatchDraft } from "../send/batch-send-draft";
import {
  batchRequestBroadcast,
  batchWave,
  clearBatchSendPopup,
  heldBatchId,
  readBatchSession,
  setBatchSessionSent,
} from "../send/batch-send-session";
import type { QueueBatchSendResult } from "../../shared/protocol";

function inShellHostFromPage(): UiHost {
  const surface = walletShellSurfaceFromHref(window.location.href);
  return surface === "sidebar" ? "sidebar" : "window";
}

let abortRequestId: string | null = null;

export function syncWalletSendAbortId(id: string | null): void {
  abortRequestId = id;
}

/** Single popup abort for in-wallet send pending (pagehide/beforeunload/leaving the approval view). */
export function abortWalletSendOnPopupUnload(): void {
  const rid = abortRequestId;
  if (!rid) return;
  abortRequestId = null;
  void sendExtensionRequest("ui.abortPending", { requestId: rid });
}

async function leaveBatchWave(
  api: ReturnType<typeof usePopupContext>,
  sent: number,
  openRequestId: string | null,
): Promise<void> {
  const known = openRequestId != null && batchRequestBroadcast(openRequestId);
  const batchId = heldBatchId();
  clearBatchSendPopup();
  let broadcast = known;
  if (openRequestId) {
    const aborted = await sendExtensionRequest("ui.abortPending", { requestId: openRequestId });
    broadcast = broadcast || Boolean((aborted.result as { broadcast?: boolean } | undefined)?.broadcast);
    syncWalletSendAbortId(null);
    api.setActiveWalletSendRequestId(null);
  }
  if (batchId) await sendExtensionRequest("wallet.cancelBatchSend", { batchId });
  const finished = broadcast ? Math.max(sent, 1) : sent;
  if (finished > 0) {
    clearBatchDraft();
    api.setDetailTokenId(null);
    api.setHomeAssetsForce(true);
    api.navigateTo("home-token");
    return;
  }
  api.navigateTo("batch-send");
}

export const ApprovalHost = memo(function ApprovalHost({ requestId }: { requestId: string }): JSX.Element {
  const api = usePopupContext();

  useEffect(() => {
    if (!readBatchSession()) return;
    api.setBackOverride(() => {
      void leaveBatchWave(api, readBatchSession()?.sent ?? 0, requestId);
      return true;
    });
    return () => api.setBackOverride(null);
  }, [api, requestId]);

  return (
    <ApprovalShell
      requestId={requestId}
      host={inShellHostFromPage()}
      callbacks={{
        onClose: () => {
          if (readBatchSession()) {
            void leaveBatchWave(api, readBatchSession()?.sent ?? 0, requestId);
            return;
          }
          api.navigateTo("token-send");
        },
        onWalletSendReject: () => {
          syncWalletSendAbortId(null);
          api.setActiveWalletSendRequestId(null);
          if (readBatchSession()) {
            const sent = readBatchSession()?.sent ?? 0;
            const broadcast = takeRejectBroadcast();
            void leaveBatchWave(api, broadcast ? Math.max(sent, 1) : sent, null);
            return;
          }
          const mergeId = consumeMergeApproval();
          if (mergeId) {
            void sendExtensionRequest("wallet.cancelMergeBatch", { requestId: mergeId });
            api.navigateTo("merge");
            return;
          }
          const registerFrom = consumeRegisterFrom();
          if (registerFrom === "shield") {
            api.navigateTo("shield");
            return;
          }
          if (registerFrom === "tab") {
            returnToPrivateTab();
            api.navigateTo("home-token");
            return;
          }
          api.navigateTo(consumeUnshieldApproval() ? "unshield" : consumePrivateSendApproval() ? "private-send" : consumeShieldApproval() ? "shield" : "token-send");
        },
        onWalletSendSuccessExit: () => {
          const session = readBatchSession();
          if (session) {
            const sent = session.sent + 1;
            setBatchSessionSent(sent);
            if (sent < session.groupCount) {
              const waveAtStart = batchWave();
              void sendExtensionRequest("wallet.queueBatchSend", {
                batchId: session.batchId,
                settledRequestId: requestId,
              }).then((res) => {
                const body = res.ok ? (res.result as QueueBatchSendResult) : null;
                if (batchWave() !== waveAtStart || !readBatchSession()) {
                  if (body?.kind === "queued") {
                    void sendExtensionRequest("ui.abortPending", { requestId: body.requestId });
                  }
                  return;
                }
                if (!res.ok || !body || body.kind !== "queued") {
                  void leaveBatchWave(api, sent, null);
                  return;
                }
                api.setActiveWalletSendRequestId(body.requestId);
                syncWalletSendAbortId(body.requestId);
              });
              return;
            }
            syncWalletSendAbortId(null);
            api.setActiveWalletSendRequestId(null);
            clearBatchSendPopup();
            clearBatchDraft();
            api.setDetailTokenId(null);
            api.setHomeAssetsForce(true);
            api.navigateTo("home-token");
            return;
          }
          syncWalletSendAbortId(null);
          api.setActiveWalletSendRequestId(null);
          clearBatchDraft();
          const registerFrom = consumeRegisterFrom();
          api.setDetailTokenId(null);
          api.setHomeAssetsForce(true);
          if (registerFrom === "shield") {
            api.navigateTo("shield");
            return;
          }
          if (registerFrom === "tab") returnToPrivateTab();
          api.navigateTo("home-token");
        },
      }}
    />
  );
});
