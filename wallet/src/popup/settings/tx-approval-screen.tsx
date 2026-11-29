/**
 * Settings page for wallet-driven transaction auto-approval.
 * Does not sign or enqueue transactions.
 */
import type { JSX } from "react";
import type { PublicSettings } from "../../shared/protocol";
import { useT } from "../state/useT";
import { patchSettingsPartial, useSettingsIo } from "./settings-logic";

export function TxApprovalSettingsScreen({ settings }: { settings: PublicSettings }): JSX.Element {
  const io = useSettingsIo();
  const { locale, t } = useT();
  return (
    <>
      <div className="tx-ai-toggle-row">
        <span className="name">{t("settings.txApproval.auto")}</span>
        <button
          type="button"
          className="tx-ai-switch"
          role="switch"
          aria-checked={settings.walletAutoApprovalEnabled}
          onClick={() => {
            void patchSettingsPartial(
              { walletAutoApprovalEnabled: !settings.walletAutoApprovalEnabled },
              io,
              locale,
            );
          }}
        />
      </div>
      <p className="settings-help">{t("settings.txApproval.autoHelp")}</p>
    </>
  );
}
