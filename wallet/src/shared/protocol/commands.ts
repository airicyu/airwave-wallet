/**
 * Names extension commands and the in-memory pending record shared by the
 * service worker and extension pages. Does not dispatch or persist them.
 */

export type AirwaveCommand =
  | "debug.ping"
  | "dapp.connect"
  | "dapp.disconnect"
  | "dapp.signMessage"
  | "dapp.signOffchainMessage"
  | "dapp.signIn"
  | "dapp.signTransaction"
  | "dapp.signAndSendTransaction"
  | "ui.getPending"
  | "ui.resolvePending"
  | "ui.simulatePendingTx"
  | "ui.probeSignBlockhash"
  | "ui.abortPending"
  | "wallet.unlock"
  | "wallet.lock"
  | "wallet.getState"
  | "wallet.readIntegrationSecrets"
  | "wallet.createVault"
  | "wallet.importAccount"
  | "wallet.previewSeedAccounts"
  | "wallet.importSeedAccount"
  | "wallet.generateSeedAccount"
  | "wallet.generateAccount"
  | "wallet.setActiveAccount"
  | "wallet.reorderAccounts"
  | "wallet.renameAccount"
  | "wallet.deleteAccount"
  | "wallet.addReadOnlyAccount"
  | "wallet.createCombinedAccount"
  | "wallet.addCombinedSub"
  | "wallet.removeCombinedSub"
  | "wallet.setCombinedMain"
  | "wallet.reorderCombinedSubs"
  | "wallet.setCombinedMemberName"
  | "wallet.exportAccountSecret"
  | "wallet.disconnectOrigin"
  | "wallet.disconnectAllOrigins"
  | "wallet.getHomeTokens"
  | "wallet.listClosableTokenAccounts"
  | "wallet.planCloseEmpty"
  | "wallet.commitCloseEmpty"
  | "wallet.getHomeActivity"
  | "wallet.privacyStatus"
  | "wallet.privacyRegister"
  | "wallet.beginShield"
  | "wallet.beginPrivateSend"
  | "wallet.privacyRecipient"
  | "wallet.beginUnshield"
  | "wallet.beginMerge"
  | "wallet.finishMergeBatch"
  | "wallet.cancelMergeBatch"
  | "wallet.beginSend"
  | "wallet.beginBatchSend"
  | "wallet.queueBatchSend"
  | "wallet.cancelBatchSend"
  | "sns.resolve"
  | "addressBook.add"
  | "addressBook.rename"
  | "addressBook.remove"
  | "addressBook.reorder"
  | "wallet.changeVaultPassword"
  | "storage.patchSettings"
  | "shell.getLastNormalWindowId"
  | "shell.getSidebarDappApproval"
  | "shell.switchToWindow"
  | "shell.sidebarOpened";

export const PENDING_TIMEOUT_MS = 120_000;

export type ExtensionRequest = {
  kind: "airwave-ext-req";
  requestId: string;
  command: AirwaveCommand;
  payload?: unknown;
  origin?: string;
  tabId?: number;
  frameId?: number;
};

export type ExtensionResponse = {
  kind: "airwave-ext-res";
  requestId: string;
  ok: boolean;
  result?: unknown;
  error?: { code: string; message: string };
};

export type PendingKind =
  | "connect"
  | "signMessage"
  | "signOffchainMessage"
  | "signIn"
  | "signTransaction"
  | "signAndSendTransaction"
  | "walletSend";

export type UiHost = "popout" | "popup" | "window" | "sidebar";

/** In-wallet approval host from 0.13 (includes legacy in-memory `"popup"`). */
export function isInWalletShellHost(host: UiHost): boolean {
  return host === "popup" || host === "window" || host === "sidebar";
}

/** In-wallet action that built a walletSend. Absent for site sign requests. */
export type WalletAction =
  | "send"
  | "shield"
  | "unshield"
  | "privateSend"
  | "register"
  | "merge";

export type PendingRecord = {
  kind: PendingKind;
  tabId: number;
  frameId: number;
  origin: string;
  payload: unknown;
  createdAt: number;
  uiHost: UiHost;
  /** Signing account frozen at enqueue for signMessage / signTransaction / signAndSendTransaction (SW memory only). */
  signAccountId?: string;
  /** Set only for origin airwave:wallet. Service-worker memory; not stored. */
  walletAction?: WalletAction;
  /** signMessage: SW verdict at enqueue (popout trusts this flag only). */
  messageLooksLikeTx?: boolean;
  /**
   * Connected origin called connect again while locked (not silent).
   * After unlock, finish the connection without showing connect consent.
   */
  reconnectWhileLocked?: boolean;
};

export type ConnectPayload = {
  silent?: boolean;
};

export type SignMessagePayload = {
  message: number[];
};

export type SignOffchainMessagePayload = {
  message: string;
  requiredSigners: number[][];
};

export type SignInPayload = {
  statementText: string;
  offchain: boolean;
};

export type SignTransactionPayload = {
  transaction: number[];
  chain: string;
};

export type SignAndSendTransactionPayload = {
  transaction: number[];
  chain: string;
};

export type BeginSendPayload = {
  tokenId: string;
  amountUi: string;
  recipient: string;
};

export type BeginBatchSendPayload = {
  legs: { tokenId: string; amountUi: string }[];
  recipient: string;
};

export type BatchSendGroupLeg = {
  tokenId: string;
  symbol: string;
  amountUi: string;
};

export type BeginBatchSendResult =
  | { kind: "single"; requestId: string }
  | {
      kind: "batch";
      batchId: string;
      groups: [BatchSendGroupLeg[], BatchSendGroupLeg[], ...BatchSendGroupLeg[][]];
    };

export type QueueBatchSendPayload = {
  batchId: string;
  settledRequestId?: string;
};

export type QueueBatchSendResult =
  | { kind: "queued"; requestId: string }
  | { kind: "done"; sent: number };

export type CancelBatchSendPayload = { batchId: string };
export type CancelBatchSendResult = { sent: number };

/** Extension-page runtime only; not airwave-bridge-*. */
export type WalletSendSettledNotice = {
  kind: "airwave-wallet-send-settled";
  requestId: string;
  ok: boolean;
  error?: string;
  signature?: string;
};

export type WalletSendProgressNotice = {
  kind: "airwave-wallet-send-progress";
  requestId: string;
  error: string;
  /** Pretty-printed RPC/preflight err + logs; omitted when there is nothing extra. */
  detail?: string;
  /** False when sendTransaction preflight rejected the tx (never landed). */
  landed?: boolean;
  signature?: string;
};

export type BlockhashProbeSide = "valid" | "invalid" | "unknown";

export type BlockhashProbeResult = {
  devnet: BlockhashProbeSide;
  mainnet: BlockhashProbeSide;
};

export type ResolvePendingPayload = {
  requestId: string;
  decision: "approve" | "reject";
};
