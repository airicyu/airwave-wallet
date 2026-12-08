/**
 * Home, token, send, and address-book screens inside the popup shell.
 * Does not draw the top bar, account screens, or settings.
 */
import type { JSX } from "react";
import { useEffect, useState } from "react";
import { HomeActivityList } from "./home/HomeActivityList";
import { HomeTokenList, TokenDetailView } from "./home/HomeTokenList";
import { PrivateBalancesPanel } from "./privacy/PrivateBalancesPanel";
import { PrivateTokenDetail } from "./privacy/PrivateTokenDetail";
import { ShieldForm } from "./privacy/ShieldForm";
import { MergeForm } from "./privacy/MergeForm";
import { UnshieldForm } from "./privacy/UnshieldForm";
import { UnshieldPick } from "./privacy/UnshieldPick";
import { PrivateSendForm } from "./privacy/PrivateSendForm";
import { ShieldPick } from "./privacy/ShieldPick";
import { clearShieldAmount, setShieldBack } from "./privacy/shield-approval";
import { takePrivateTab } from "./privacy/register-return";
import { CloseEmptyRecycleButton } from "./close-empty/CloseEmptyFeature";
import { RefreshAssetsButton } from "./home/RefreshAssetsButton";
import { ApprovalHost } from "./approval/ApprovalHost";
import { jsonRpcMissing } from "../shared/protocol";
import { sendExtensionRequest } from "../shared/protocol";
import { isCombinedAccount } from "../shared/accounts";
import { canWalletSendFromActiveAccount } from "../shared/send";
import { screenEnterKey } from "./runtime";
import { TokenSendForm } from "./send/TokenSendForm";
import { BatchSendPick } from "./send/BatchSendPick";
import { BatchSendForm } from "./send/BatchSendForm";
import { BatchSendConfirm } from "./send/BatchSendConfirm";
import { IconSend, IconShield } from "./components/StrokeIcon";
import { AddressCardRenameScreen, AddressCardsAddScreen, AddressCardsScreen, SendPickScreen } from "./address-cards/AddressCardsScreens";
import { usePopupContext } from "./state/PopupContext";
import { useT } from "./state/useT";

export function HomeViews(): JSX.Element {
  const {
    wallet,
    currentView,
    detailTokenId,
    setDetailTokenId,
    activeWalletSendRequestId,
    navSeq,
    navigateTo,
    setCloseEmptyEntries,
    setHomeAssetsForce,
  } = usePopupContext();
  const { t } = useT();
  const [assetTab, setAssetTab] = useState<"tokens" | "private">("tokens");
  const [privateRefresh, setPrivateRefresh] = useState(0);
  const active = wallet?.accounts.find((account) => account.id === wallet.activeAccountId);
  const canBatchSend = wallet != null && canWalletSendFromActiveAccount(wallet.accounts, active, wallet.unlocked);
  const canShieldFromTokens = canBatchSend && active != null && !isCombinedAccount(active);
  useEffect(() => {
    if (currentView === "home-token" && takePrivateTab()) setAssetTab("private");
  }, [currentView]);
  if (!wallet) return <></>;
  return (
    <>
          {currentView === "home-token" ? (
            <section id="screen-home-token" className="screen">
              <div className="section-head section-head-tokens">
                <div className="asset-subtabs" role="tablist">
                  <button
                    type="button"
                    className={assetTab === "tokens" ? "asset-subtab active" : "asset-subtab"}
                    onClick={() => setAssetTab("tokens")}
                  >
                    {t("home.tokens")}
                  </button>
                  <button
                    type="button"
                    className={assetTab === "private" ? "asset-subtab active" : "asset-subtab"}
                    onClick={() => setAssetTab("private")}
                  >
                    {t("home.privateBalances")}
                  </button>
                </div>
                <div className="section-head-actions">
                {assetTab === "tokens" && !jsonRpcMissing(wallet.settings) ? (
                  <>
                <CloseEmptyRecycleButton
                  wallet={wallet}
                  onOpen={async () => {
                    const res = await sendExtensionRequest("wallet.listClosableTokenAccounts", {});
                    if (res.ok) {
                      const body = res.result as { entries?: import("../shared/close-empty").ClosableEntry[] };
                      setCloseEmptyEntries(body.entries ?? []);
                    }
                    navigateTo("close-empty-pick");
                  }}
                />
                <RefreshAssetsButton
                  activeAccountId={wallet.activeAccountId}
                  currentView={currentView}
                  onRefresh={() => setHomeAssetsForce(true)}
                />
                  </>
                ) : null}
                {assetTab === "private" ? (
                  <RefreshAssetsButton
                    activeAccountId={wallet.activeAccountId}
                    currentView={`${currentView}:private`}
                    onRefresh={() => setPrivateRefresh((n) => n + 1)}
                  />
                ) : null}
                </div>
              </div>
              {assetTab === "private" ? (
                <PrivateBalancesPanel refreshKey={privateRefresh} />
              ) : (
              <div className="home-token-panel">
              {(canBatchSend || canShieldFromTokens) && !jsonRpcMissing(wallet.settings) ? (
                <div className="privacy-actions">
                  {canBatchSend ? (
                    <button type="button" className="token-detail-action" onClick={() => navigateTo("batch-send-pick")}>
                      <IconSend />
                      {t("send.action")}
                    </button>
                  ) : null}
                  {canShieldFromTokens ? (
                    <button type="button" className="token-detail-action" onClick={() => navigateTo("shield-pick")}>
                      <IconShield />
                      {t("privacy.shield")}
                    </button>
                  ) : null}
                </div>
              ) : null}
              <HomeTokenList
                wallet={wallet}
                currentView={currentView}
                onOpenDetail={(tokenId) => {
                  setDetailTokenId(tokenId);
                  navigateTo("token-detail");
                }}
              />
              </div>
              )}
            </section>
          ) : null}

          {currentView === "private-detail" ? (
            <section id="screen-private-detail" className="screen">
              {detailTokenId ? <PrivateTokenDetail mint={detailTokenId} /> : null}
            </section>
          ) : null}

          {currentView === "token-detail" ? (
            <section id="screen-token-detail" className="screen">
              {detailTokenId ? (
                <TokenDetailView
                  wallet={wallet}
                  tokenId={detailTokenId}
                  onSend={() => navigateTo("token-send")}
                  onShield={() => {
                    clearShieldAmount();
                    setShieldBack("token-detail");
                    navigateTo("shield");
                  }}
                />
              ) : (
                <div id="token-detail-root" className="token-detail" />
              )}
            </section>
          ) : null}

          {currentView === "merge" ? (
            <section id="screen-merge" className="screen">
              <MergeForm />
            </section>
          ) : null}

          {currentView === "unshield-pick" ? (
            <section id="screen-unshield-pick" className="screen">
              <UnshieldPick />
            </section>
          ) : null}

          {currentView === "unshield" ? (
            <section id="screen-unshield" className="screen">
              <UnshieldForm />
            </section>
          ) : null}

          {currentView === "private-send" ? (
            <section id="screen-private-send" className="screen">
              <PrivateSendForm addressBook={wallet.addressBook} />
            </section>
          ) : null}

          {currentView === "shield-pick" ? (
            <section id="screen-shield-pick" className="screen">
              <ShieldPick />
            </section>
          ) : null}

          {currentView === "shield" ? (
            <section id="screen-shield" className="screen">
              <ShieldForm />
            </section>
          ) : null}

          {currentView === "token-send" ? (
            <section id="screen-token-send" className="screen">
              <TokenSendForm wallet={wallet} />
            </section>
          ) : null}

          {currentView === "batch-send-pick" ? (
            <section id="screen-batch-send-pick" className="screen">
              <BatchSendPick />
            </section>
          ) : null}

          {currentView === "batch-send" ? (
            <section id="screen-batch-send" className="screen">
              <BatchSendForm wallet={wallet} />
            </section>
          ) : null}

          {currentView === "batch-send-confirm" ? (
            <section id="screen-batch-send-confirm" className="screen">
              <BatchSendConfirm wallet={wallet} />
            </section>
          ) : null}

          {currentView === "send-pick" ? (
            <section id="screen-send-pick" className="screen">
              <SendPickScreen wallet={wallet} />
            </section>
          ) : null}

          {currentView === "address-cards" ? (
            <section id="screen-address-cards" className="screen">
              <AddressCardsScreen wallet={wallet} />
            </section>
          ) : null}

          {currentView === "address-cards-add" ? (
            <section id="screen-address-cards-add" className="screen">
              <AddressCardsAddScreen />
            </section>
          ) : null}

          {currentView === "address-card-rename" ? (
            <section id="screen-address-card-rename" className="screen">
              <AddressCardRenameScreen key={screenEnterKey("address-card-rename", navSeq)} wallet={wallet} />
            </section>
          ) : null}

          {currentView === "send-approval" && activeWalletSendRequestId ? (
            <section id="screen-send-approval" className="screen approval-shell-host">
              <ApprovalHost key={activeWalletSendRequestId} requestId={activeWalletSendRequestId} />
            </section>
          ) : null}
          {currentView === "home-activity" ? (
            <HomeActivityList wallet={wallet} currentView={currentView} />
          ) : null}
    </>
  );
}
