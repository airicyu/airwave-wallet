/**
 * Popup view, menu, and back navigation.
 * Does not mirror chrome.storage or own close-empty drafts.
 */
import { useCallback, useRef, useState, type MutableRefObject } from "react";
import { abortWalletSendOnPopupUnload } from "../approval/ApprovalHost";
import { BACK_PARENT } from "../runtime";
import { noteCombinedCreateNavigation } from "../accounts/combined/combined-logic";
import { clearSendDraft } from "../send/send-draft";
import { clearBatchAmounts, clearBatchDraft } from "../send/batch-send-draft";
import { clearBatchSendPopup, heldBatchId, readBatchPlan, readBatchSession, batchRequestBroadcast } from "../send/batch-send-session";
import { sendExtensionRequest } from "../../shared/protocol";
import type { View } from "../types";

type NavBag = {
  currentView: View;
  activeWalletSendRequestId: string | null;
  focusAccountId: string | null;
};

export function usePopupNavigation(deps: {
  accountCount: number;
  clearError: () => void;
  setDetailTokenId: (id: string | null) => void;
  setFocusAccountId: (id: string | null) => void;
  setPendingSendFormError: (value: string | null) => void;
  setActiveWalletSendRequestId: (id: string | null) => void;
  setHomeAssetsForce: (value: boolean) => void;
  bagRef: MutableRefObject<NavBag>;
  resetCloseEmptyFlow: () => void;
  clearCloseEmptyDraft: () => void;
}) {
  const [currentView, setCurrentView] = useState<View>("home-token");
  const [menuOpen, setMenuOpen] = useState(false);
  const [navSeq, setNavSeq] = useState(0);
  const [titleOverride, setTitleOverride] = useState<string | null>(null);
  const backOverrideRef = useRef<(() => boolean) | null>(null);
  const depsRef = useRef(deps);
  depsRef.current = deps;

  const navigateTo = useCallback((next: View, accountId?: string) => {
    const d = depsRef.current;
    const current = d.bagRef.current.currentView;
    d.clearError();

    if (current !== next) {
      if (
        current === "batch-send-confirm" &&
        next !== "send-approval" &&
        readBatchPlan() &&
        !readBatchSession()
      ) {
        const batchId = readBatchPlan()?.batchId;
        if (batchId) void sendExtensionRequest("wallet.cancelBatchSend", { batchId });
        clearBatchSendPopup();
        if (next !== "batch-send") next = "batch-send";
      }
      if (current === "send-approval" && next !== "send-approval" && readBatchSession()) {
        const batchId = heldBatchId();
        const sent = readBatchSession()?.sent ?? 0;
        const openId = d.bagRef.current.activeWalletSendRequestId;
        const known = openId != null && batchRequestBroadcast(openId);
        clearBatchSendPopup();
        if (batchId) void sendExtensionRequest("wallet.cancelBatchSend", { batchId });
        d.bagRef.current.activeWalletSendRequestId = null;
        d.setActiveWalletSendRequestId(null);
        void (async () => {
          let broadcast = known;
          if (openId) {
            const aborted = await sendExtensionRequest("ui.abortPending", { requestId: openId });
            broadcast = broadcast || Boolean((aborted.result as { broadcast?: boolean } | undefined)?.broadcast);
          }
          if (broadcast || sent > 0) {
            clearBatchDraft();
            d.setHomeAssetsForce(true);
            d.setPendingSendFormError(null);
            if (d.bagRef.current.currentView !== "home-token") navigateTo("home-token");
          }
        })();
      }
      if (current === "send-approval" && next !== "send-approval" && d.bagRef.current.activeWalletSendRequestId) {
        abortWalletSendOnPopupUnload();
        d.bagRef.current.activeWalletSendRequestId = null;
        d.setActiveWalletSendRequestId(null);
      }
      if (current === "token-send" && next !== "token-send" && next !== "send-approval") {
        d.setPendingSendFormError(null);
      }
      const sendFlow = current === "token-send" || current === "send-pick" || current === "send-approval";
      const stayInSend = next === "token-send" || next === "send-pick" || next === "send-approval";
      if (sendFlow && !stayInSend) clearSendDraft();
      if (current === "batch-send" && next === "batch-send-pick") clearBatchAmounts();
      const batchViews = current === "batch-send-pick" || current === "batch-send" || current === "batch-send-confirm";
      const stayInBatch =
        next === "batch-send-pick" ||
        next === "batch-send" ||
        next === "batch-send-confirm" ||
        next === "send-pick" ||
        next === "send-approval";
      if ((batchViews || (current === "send-approval" && readBatchSession())) && !stayInBatch) clearBatchDraft();
      // Address book opened from the amount screen is not itself a batch view.
      // Leaving it for Tokens (or any other non-batch view) must drop the selection.
      if (current === "send-pick" && !stayInBatch) clearBatchDraft();
      // Tokens-tab Send starts a new pick. Back from the amount screen is the only return that keeps the selection.
      if (next === "batch-send-pick" && current !== "batch-send") clearBatchDraft();
      noteCombinedCreateNavigation(current, next);
      if (next === "token-send" && current !== "token-send") {
        d.setPendingSendFormError(null);
      }
    }

    if (accountId !== undefined) {
      d.setFocusAccountId(accountId);
      d.bagRef.current.focusAccountId = accountId;
    }
    d.bagRef.current.currentView = next;
    setCurrentView(next);
    setMenuOpen(false);
    setNavSeq((n) => n + 1);
    setTitleOverride(null);
  }, []);

  const handleBack = useCallback(() => {
    const d = depsRef.current;
    if (backOverrideRef.current?.()) return;
    const view = d.bagRef.current.currentView;
    if (view === "close-empty-sending") return;
    if (view === "rpc-guide") return;
    if (view === "settings-rpc" && d.accountCount === 0) {
      navigateTo("add-account");
      return;
    }
    if (view === "close-empty-pick") {
      d.resetCloseEmptyFlow();
    }
    if (view === "close-empty-confirm") {
      d.clearCloseEmptyDraft();
    }
    if (view === "token-detail" || view === "private-detail") {
      d.setDetailTokenId(null);
      navigateTo("home-token");
      return;
    }
    navigateTo(BACK_PARENT[view] ?? "home-token");
  }, [navigateTo]);

  const setBackOverride = useCallback((fn: (() => boolean) | null) => {
    backOverrideRef.current = fn;
  }, []);

  return {
    currentView,
    setCurrentView,
    menuOpen,
    setMenuOpen,
    navSeq,
    titleOverride,
    setTitleOverride,
    navigateTo,
    handleBack,
    setBackOverride,
  };
}
