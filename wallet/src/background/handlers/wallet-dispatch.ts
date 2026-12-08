/**
 * Dispatches wallet.* extension commands to vault, accounts, send, home tokens/activity, and close-empty modules.
 * Does not implement command business logic beyond routing.
 */
import type { ExtensionRequest, ExtensionResponse } from "../../shared/protocol";
import {
  handleCommitCloseEmpty,
  handleListClosableTokenAccounts,
  handlePlanCloseEmpty,
} from "../close-empty";
import { handleGetHomeActivity } from "../home-activity";
import { handleBeginMerge, handleCancelMergeBatch, handleFinishMergeBatch } from "../privacy/begin-merge";
import { handleBeginPrivateSend, handlePrivacyRecipient } from "../privacy/begin-private-send";
import { handleBeginUnshield } from "../privacy/begin-unshield";
import { handleBeginShield } from "../privacy/begin-shield";
import { handlePrivacyRegister, handlePrivacyStatus } from "../privacy/commands";
import { handleGetHomeTokens } from "../home-tokens";
import { respond } from "../messaging";
import { handleResolveSns } from "../sns/resolve-sns-command";
import {
  handleAddCombinedSub,
  handleAddressBookAdd,
  handleAddressBookRemove,
  handleAddressBookRename,
  handleAddressBookReorder,
  handleAddReadOnlyAccount,
  handleBeginSend,
  handleBeginBatchSend,
  handleCancelBatchSend,
  handleQueueBatchSend,
  handleChangeVaultPassword,
  handleCreateCombinedAccount,
  handleCreateVault,
  handleDeleteAccount,
  handleDisconnectAllOrigins,
  handleDisconnectOrigin,
  handleExportAccountSecret,
  handleGenerateAccount,
  handleGenerateSeedAccount,
  handleGetState,
  handleImportAccount,
  handleImportSeedAccount,
  handleLock,
  handlePatchSettings,
  handleReadIntegrationSecrets,
  handlePreviewSeedAccounts,
  handleRemoveCombinedSub,
  handleReorderCombinedSubs,
  handleSetCombinedMemberName,
  handleReorderAccounts,
  handleRenameAccount,
  handleSetActiveAccount,
  handleSetCombinedMain,
  handleUnlock,
} from "../wallet";

import {
  handleShellGetLastNormalWindowId,
  handleShellGetSidebarDappApproval,
  handleShellSidebarOpened,
  handleShellSwitchToWindow,
} from "../shell";

export async function handleWalletCommand(
  req: ExtensionRequest,
  sender: chrome.runtime.MessageSender,
): Promise<ExtensionResponse> {
  if (req.command === "wallet.getState") return handleGetState(req);
  if (req.command === "wallet.readIntegrationSecrets") return handleReadIntegrationSecrets(req);
  if (req.command === "wallet.lock") return handleLock(req);
  if (req.command === "wallet.unlock") return handleUnlock(req);
  if (req.command === "wallet.changeVaultPassword") return handleChangeVaultPassword(req);
  if (req.command === "wallet.createVault") return handleCreateVault(req);
  if (req.command === "wallet.generateSeedAccount") return handleGenerateSeedAccount(req);
  if (req.command === "wallet.generateAccount") return handleGenerateAccount(req);
  if (req.command === "wallet.importAccount") return handleImportAccount(req);
  if (req.command === "wallet.previewSeedAccounts") return handlePreviewSeedAccounts(req);
  if (req.command === "wallet.importSeedAccount") return handleImportSeedAccount(req);
  if (req.command === "wallet.setActiveAccount") return handleSetActiveAccount(req);
  if (req.command === "wallet.reorderAccounts") return handleReorderAccounts(req);
  if (req.command === "wallet.renameAccount") return handleRenameAccount(req);
  if (req.command === "wallet.exportAccountSecret") return handleExportAccountSecret(req);
  if (req.command === "wallet.addReadOnlyAccount") return handleAddReadOnlyAccount(req);
  if (req.command === "wallet.createCombinedAccount") return handleCreateCombinedAccount(req);
  if (req.command === "wallet.addCombinedSub") return handleAddCombinedSub(req);
  if (req.command === "wallet.removeCombinedSub") return handleRemoveCombinedSub(req);
  if (req.command === "wallet.setCombinedMain") return handleSetCombinedMain(req);
  if (req.command === "wallet.reorderCombinedSubs") return handleReorderCombinedSubs(req);
  if (req.command === "wallet.setCombinedMemberName") return handleSetCombinedMemberName(req);
  if (req.command === "wallet.deleteAccount") return handleDeleteAccount(req);
  if (req.command === "wallet.disconnectOrigin") return handleDisconnectOrigin(req);
  if (req.command === "wallet.disconnectAllOrigins") return handleDisconnectAllOrigins(req);
  if (req.command === "sns.resolve") return handleResolveSns(req);
  if (req.command === "wallet.beginSend") return handleBeginSend(req, sender);
  if (req.command === "wallet.beginBatchSend") return handleBeginBatchSend(req, sender);
  if (req.command === "wallet.queueBatchSend") return handleQueueBatchSend(req, sender);
  if (req.command === "wallet.cancelBatchSend") return handleCancelBatchSend(req);
  if (req.command === "addressBook.add") return handleAddressBookAdd(req);
  if (req.command === "addressBook.rename") return handleAddressBookRename(req);
  if (req.command === "addressBook.remove") return handleAddressBookRemove(req);
  if (req.command === "addressBook.reorder") return handleAddressBookReorder(req);
  if (req.command === "shell.getLastNormalWindowId") return handleShellGetLastNormalWindowId(req);
  if (req.command === "shell.getSidebarDappApproval") return handleShellGetSidebarDappApproval(req);
  if (req.command === "shell.switchToWindow") return handleShellSwitchToWindow(req);
  if (req.command === "shell.sidebarOpened") return handleShellSidebarOpened(req);
  if (req.command === "wallet.getHomeTokens") return handleGetHomeTokens(req);
  if (req.command === "wallet.listClosableTokenAccounts") return handleListClosableTokenAccounts(req);
  if (req.command === "wallet.planCloseEmpty") return handlePlanCloseEmpty(req);
  if (req.command === "wallet.commitCloseEmpty") return handleCommitCloseEmpty(req);
  if (req.command === "wallet.getHomeActivity") return handleGetHomeActivity(req);
  if (req.command === "wallet.privacyStatus") return handlePrivacyStatus(req);
  if (req.command === "wallet.privacyRegister") return handlePrivacyRegister(req, sender);
  if (req.command === "wallet.beginShield") return handleBeginShield(req, sender);
  if (req.command === "wallet.beginPrivateSend") return handleBeginPrivateSend(req, sender);
  if (req.command === "wallet.privacyRecipient") return handlePrivacyRecipient(req);
  if (req.command === "wallet.beginUnshield") return handleBeginUnshield(req, sender);
  if (req.command === "wallet.beginMerge") return handleBeginMerge(req, sender);
  if (req.command === "wallet.finishMergeBatch") return handleFinishMergeBatch(req);
  if (req.command === "wallet.cancelMergeBatch") return handleCancelMergeBatch(req);
  if (req.command === "storage.patchSettings") return handlePatchSettings(req);
  return respond({
    kind: "airwave-ext-res",
    requestId: req.requestId,
    ok: false,
    error: { code: "UNKNOWN", message: "Unknown wallet command" },
  });
}
