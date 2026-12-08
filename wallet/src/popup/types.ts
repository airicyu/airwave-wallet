/**
 * Shared TypeScript types for popup wallet mirror state, connection summaries, and navigable view names.
 * Contains no runtime logic or UI rendering.
 */
import type { AccountMeta, AddressCard, PublicSettings } from "../shared/protocol";
import type { MessageKey } from "../shared/i18n";

export type ConnectionSummary = {
  origin: string;
  accountId: string;
  connectedAt: number;
};

export type State = {
  vaultExists: boolean;
  unlocked: boolean;
  accounts: AccountMeta[];
  activeAccountId: string | null;
  settings: PublicSettings;
  connections: ConnectionSummary[];
  addressBook: AddressCard[];
};

export type View =
  | "home-token"
  | "home-activity"
  | "rpc-guide"
  | "token-detail"
  | "private-detail"
  | "shield"
  | "shield-pick"
  | "private-send"
  | "unshield"
  | "unshield-pick"
  | "merge"
  | "token-send"
  | "batch-send-pick"
  | "batch-send"
  | "batch-send-confirm"
  | "send-pick"
  | "address-cards"
  | "address-cards-add"
  | "send-approval"
  | "close-empty-pick"
  | "close-empty-confirm"
  | "close-empty-sending"
  | "close-empty-result"
  | "accounts"
  | "add-account"
  | "add-generate"
  | "add-generate-seed"
  | "add-import"
  | "add-import-secret"
  | "add-import-seed"
  | "add-watch"
  | "add-combined"
  | "add-combined-add"
  | "add-combined-paste"
  | "add-combined-local"
  | "account-rename"
  | "account-manage"
  | "account-combined-manage"
  | "account-switch"
  | "account-manage-add"
  | "account-manage-paste"
  | "account-manage-local"
  | "account-member-rename"
  | "address-card-rename"
  | "account-reveal-key"
  | "settings"
  | "settings-locale"
  | "settings-network"
  | "settings-rpc"
  | "settings-keys"
  | "settings-tx-ai"
  | "settings-tx-fee"
  | "settings-tx-approval"
  | "settings-wallet-lock"
  | "settings-debug"
  | "settings-password"
  | "about"
  | "about-disclaimer"
  | "about-terms"
  | "about-privacy"
  | "connected-sites";

export const SUBPAGE_TITLE_KEYS: Record<Exclude<View, "home-token" | "home-activity" | "rpc-guide">, MessageKey> = {
  accounts: "nav.accounts",
  "add-account": "nav.addAccount",
  "add-generate": "nav.addGenerate",
  "add-generate-seed": "nav.addGenerateSeed",
  "add-import": "nav.addImport",
  "add-import-secret": "nav.addImportSecret",
  "add-import-seed": "nav.addImportSeed",
  "add-watch": "nav.addWatch",
  "add-combined": "nav.addCombined",
  "add-combined-add": "common.add",
  "add-combined-paste": "common.address",
  "add-combined-local": "common.localAccounts",
  "account-rename": "common.name",
  "account-manage": "nav.accountManage",
  "account-combined-manage": "accounts.manageCombined",
  "account-switch": "accounts.changeCurrentWallet",
  "account-manage-add": "common.add",
  "account-manage-paste": "common.address",
  "account-manage-local": "common.localAccounts",
  "account-member-rename": "common.name",
  "account-reveal-key": "nav.accountRevealKey",
  settings: "nav.settings",
  "settings-locale": "settings.locale.title",
  "settings-network": "nav.settingsNetwork",
  "settings-rpc": "nav.settingsRpc",
  "settings-keys": "nav.settingsKeys",
  "settings-tx-ai": "nav.settingsTxAi",
  "settings-tx-fee": "nav.settingsTxFee",
  "settings-tx-approval": "nav.settingsTxApproval",
  "settings-wallet-lock": "nav.settingsWalletLock",
  "settings-debug": "nav.settingsDebug",
  "settings-password": "nav.settingsWalletLockPassword",
  about: "nav.about",
  "about-disclaimer": "nav.aboutDisclaimer",
  "about-terms": "nav.aboutTerms",
  "about-privacy": "nav.aboutPrivacy",
  "connected-sites": "nav.connectedSites",
  "token-detail": "nav.tokenDetail",
  "private-detail": "nav.privateDetail",
  "shield": "privacy.shield",
  "shield-pick": "privacy.shieldToken",
  "private-send": "privacy.privateSend",
  unshield: "privacy.unshield",
  "unshield-pick": "privacy.unshieldToken",
  merge: "privacy.mergeTitle",
  "token-send": "nav.tokenSend",
  "batch-send-pick": "nav.batchSendPick",
  "batch-send": "nav.batchSend",
  "batch-send-confirm": "nav.batchSendConfirm",
  "send-pick": "addressCards.pick",
  "address-cards": "menu.addressCards",
  "address-cards-add": "addressCards.add",
  "address-card-rename": "common.name",
  "send-approval": "nav.sendApproval",
  "close-empty-pick": "nav.closeEmptyPick",
  "close-empty-confirm": "nav.closeEmptyConfirm",
  "close-empty-sending": "nav.closeEmptySending",
  "close-empty-result": "nav.closeEmptyResult",
};

export type SecretDetect = { kind: "empty" | "bytes" | "base58"; ok: boolean };
