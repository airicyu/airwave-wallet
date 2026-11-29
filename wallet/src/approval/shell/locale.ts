/**
 * Approval shell locale load and static chrome labels on bound DOM refs.
 * Does not run simulation or resolve pending requests.
 */
import { STORAGE, type Settings } from "../../shared/protocol";
import { DEFAULT_UI_LOCALE, messageForErrorCode, parseUiLocale, t, type UiLocale } from "../../shared/i18n";
import type { MessageKey } from "../../shared/i18n";
import { isInWalletShellHost } from "../../shared/protocol";
import { applyWindowChrome } from "../../shared/shell";
import { isSignTxKind } from "./kinds";
import { sess } from "./session";
import { walletConfirmTitleKey } from "./wallet-frame";

export function tr(key: MessageKey, vars?: Record<string, string>): string {
  return t(sess.shellLocale, key, vars);
}

export function setPopoutWindowTitle(key: MessageKey): void {
  sess.shellTitleKey = key;
  if (!sess.shellConfig || isInWalletShellHost(sess.shellConfig.host)) return;
  applyWindowChrome(sess.shellLocale, tr(key));
}

export function progressUserMessage(code: string): string {
  const mapped = messageForErrorCode(sess.shellLocale, code);
  return mapped !== code ? mapped : code;
}

export async function loadShellLocale(): Promise<void> {
  try {
    const data = await chrome.storage.local.get(STORAGE.settings);
    const settings = data[STORAGE.settings] as Settings | undefined;
    sess.shellLocale = parseUiLocale(settings?.locale);
  } catch {
    sess.shellLocale = DEFAULT_UI_LOCALE;
  }
}

export function applyShellLocaleToStaticChrome(): void {
  if (!sess.shellDomBound) return;
  const copyLabel = tr("common.copy");
  sess.btnCopyPk.title = copyLabel;
  sess.btnCopyPk.setAttribute("aria-label", copyLabel);
  if (sess.btnCopySite) {
    const siteCopy = tr("approval.copySite");
    sess.btnCopySite.title = siteCopy;
    sess.btnCopySite.setAttribute("aria-label", siteCopy);
  }
  sess.signReject.textContent = tr("approval.reject");
  sess.signApprove.textContent = tr("approval.approve");
  sess.btnCloseExpired.textContent = tr("common.return");
  sess.goneTitle.textContent = tr("approval.expired");
  sess.siteLabel.textContent = tr("approval.site");
  const walletTitle = sess.pending ? walletConfirmTitleKey(sess.pending) : null;
  const titleKey =
    walletTitle ??
    (sess.pending?.kind === "signIn"
      ? "approval.signIn"
      : sess.pending && isSignTxKind(sess.pending.kind)
        ? "approval.signTx"
        : "approval.signMsg");
  sess.signPageTitle.textContent = tr(titleKey);
  document.documentElement.lang = sess.shellLocale;
  if (sess.shellTitleKey && sess.shellConfig && !isInWalletShellHost(sess.shellConfig.host)) {
    applyWindowChrome(sess.shellLocale, tr(sess.shellTitleKey));
  }
  const unlockLead = sess.viewUnlock.querySelector(".unlock-lead");
  if (unlockLead) unlockLead.textContent = tr("unlock.lead");
  sess.unlockPassword.placeholder = tr("unlock.passwordPlaceholder");
  sess.btnUnlock.textContent = tr("unlock.submit");
}
