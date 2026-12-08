/**
 * Signs approved wallet sends, broadcasts wire transactions, confirms, and notifies popup and dapp listeners.
 * Does not construct transfer instruction messages from user form fields.
 */
import bs58 from "bs58";
import { getBase64EncodedWireTransaction } from "@solana/kit";
import type { Signature } from "@solana/keys";
import type { KeyPairSigner } from "@solana/signers";
import type { SignTransactionPayload } from "../../shared/protocol";
import { solanaRpcForUrl } from "../../shared/rpc";
import { decodeWireTransaction, partiallySignWireTransaction } from "../../shared/tx";
import type { LoadedAccountKeys } from "../../shared/vault";
import { getWorkingTx } from "../pending";
import { getPending, removePending } from "../pending";
import { clearWalletSendState, getWalletSendState } from "./wallet-send-state";
import { noteBatchSendSettled } from "./batch-send-stash";
import { cancelPendingTimeout } from "../pending";
import { sendBridgeResult, tabOriginStill } from "../messaging";
import { formatSendFailureDetail } from "./send-fail-detail";

const CONFIRM_MS = 60_000;

export type WalletSendNotify = {
  progress: (
    requestId: string,
    error: string,
    extra?: { detail?: string; landed?: boolean; signature?: string },
  ) => void;
  settled: (requestId: string, ok: boolean, errorMessage?: string, signature?: string) => void;
};

export async function runWalletSendAfterApprove(
  requestId: string,
  rpcUrl: string,
  loaded: LoadedAccountKeys,
  notify: WalletSendNotify,
): Promise<void> {
  const pending = getPending(requestId);
  if (!pending || (pending.kind !== "walletSend" && pending.kind !== "signAndSendTransaction")) {
    return;
  }

  const ws = getWalletSendState(requestId);
  cancelPendingTimeout(requestId);

  if (!rpcUrl.trim()) {
    if (pending.kind === "signAndSendTransaction") {
      await sendBridgeResult(
        pending.tabId,
        {
          type: "airwave-bridge-result",
          requestId,
          ok: false,
          error: { code: "MAINNET_RPC_UNSET", message: "Mainnet RPC is not set" },
        },
        pending.frameId,
      );
    }
    removePending(requestId);
    clearWalletSendState(requestId);
    notify.settled(requestId, false, "MAINNET_RPC_UNSET");
    return;
  }

  if (ws.broadcastSig) {
    await waitConfirmOnly(requestId, rpcUrl, ws.broadcastSig, notify);
    return;
  }

  if (pending.kind === "signAndSendTransaction") {
    const still = await tabOriginStill(pending.tabId, pending.origin);
    if (still !== "ok") {
      if (still === "changed") {
        await sendBridgeResult(
          pending.tabId,
          {
            type: "airwave-bridge-result",
            requestId,
            ok: false,
            error: { code: "ORIGIN_CHANGED", message: "Tab origin changed" },
          },
          pending.frameId,
        );
      }
      removePending(requestId);
      clearWalletSendState(requestId);
      notify.settled(requestId, false, "ORIGIN_CHANGED");
      return;
    }
  }

  const { transaction } = pending.payload as SignTransactionPayload;
  const txBytes = Uint8Array.from(getWorkingTx(requestId) ?? transaction);
  try {
    decodeWireTransaction(txBytes);
  } catch {
    notify.progress(requestId, "SEND_TX_INVALID");
    return;
  }

  let signedBytes: Uint8Array;
  try {
    signedBytes = await partiallySignWireTransaction(txBytes, loaded.signer as KeyPairSigner);
  } catch {
    notify.progress(requestId, "SEND_TX_INVALID");
    return;
  }

  const rpc = solanaRpcForUrl(rpcUrl);
  const wire = getBase64EncodedWireTransaction(decodeWireTransaction(signedBytes));

  try {
    const sig = await rpc
      .sendTransaction(wire, {
        encoding: "base64",
        skipPreflight: false,
        preflightCommitment: "confirmed",
      })
      .send();
    ws.broadcastSig = sig;
    await waitConfirmOnly(requestId, rpcUrl, sig, notify);
  } catch (e) {
    notify.progress(requestId, "SEND_BROADCAST_FAILED", {
      landed: false,
      detail: formatSendFailureDetail(e),
    });
  }
}

async function waitConfirmOnly(
  requestId: string,
  rpcUrl: string,
  signature: string,
  notify: WalletSendNotify,
): Promise<void> {
  const rpc = solanaRpcForUrl(rpcUrl);
  const ws = getWalletSendState(requestId);
  try {
    const start = Date.now();
    while (Date.now() - start < CONFIRM_MS) {
      if (!getPending(requestId)) return;
      const st = await rpc
        .getSignatureStatuses([signature as Signature], { searchTransactionHistory: true })
        .send();
      const val = st.value[0];
      if (val?.confirmationStatus === "confirmed" || val?.confirmationStatus === "finalized") {
        const p = getPending(requestId);
        if (!p) return;
        if (p.kind === "signAndSendTransaction") {
          const sigBytes = Array.from(bs58.decode(signature));
          await sendBridgeResult(
            p.tabId,
            {
              type: "airwave-bridge-result",
              requestId,
              ok: true,
              result: { signature: sigBytes },
            },
            p.frameId,
          );
        }
        removePending(requestId);
        clearWalletSendState(requestId);
        noteBatchSendSettled(requestId);
        notify.settled(requestId, true, undefined, signature);
        return;
      }
      if (val?.err) {
        let detail = "";
        try {
          detail = JSON.stringify(val.err, null, 2);
        } catch {
          detail = String(val.err);
        }
        notify.progress(requestId, "SEND_CHAIN_FAILED", {
          landed: true,
          signature,
          detail,
        });
        return;
      }
      await sleep(1500);
    }
    if (ws.lastValidBlockHeight != null) {
      const slot = await rpc.getSlot({ commitment: "confirmed" }).send();
      if (Number(slot) > ws.lastValidBlockHeight) {
        notify.progress(requestId, "SEND_BLOCKHASH_EXPIRED");
        return;
      }
    }
    notify.progress(requestId, "SEND_CONFIRM_TIMEOUT");
  } catch (e) {
    notify.progress(requestId, "SEND_CONFIRM_FAILED", {
      landed: true,
      signature,
      detail: formatSendFailureDetail(e),
    });
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}
