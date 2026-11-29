# 0.61.0 direction

This is not an invitation to start coding. It names the direction so a later implementation does not invent a second architecture. The concept demo is for review. Do not edit `wallet/src` until the user asks.

## Current anchors

- Enqueue for single-transaction wallet actions: `wallet/src/background/wallet/commands/send-command.ts` (`wallet.beginSend`) and `wallet/src/background/privacy/queue-send.ts` (`queueWalletSend` used by Shield, Unshield, private Send, Register, and Merge of 52 notes or fewer). Kind is `walletSend`. Origin is `airwave:wallet`. `displayOrigin` in `wallet/src/approval/format.ts` turns that origin into the label “Airwave”.
- Approval shell framing: `wallet/src/approval/shell/flow.ts` (`renderSignShell` always sets title `approval.signTx` and button `approval.approve`), `wallet/src/approval/components/ApprovalSign.tsx` (Site row is always in the layout), `wallet/src/approval/shell/kinds.ts` (`walletSend` is a sign-and-broadcast kind).
- Expected changes, inspector, fee, details: `wallet/src/approval/sign-tx-body.ts`, `wallet/src/approval/sign-tx-deltas.ts`. Trust shield sits left of the token icon.
- Popup host and return path: `wallet/src/popup/approval/ApprovalHost.tsx`. Reject calls `onWalletSendReject` and returns to the starting form with drafts kept. Success uses the existing send-status path in `wallet/src/approval/dom/send-status.ts`.
- Close empty: `wallet/src/popup/close-empty/CloseEmptyFeature.tsx` (`CloseEmptyConfirmScreen`), `wallet/src/popup/CloseEmptyViews.tsx`, `wallet/src/background/close-empty/commit-close-empty.ts`. No pending kind today. `wallet.planCloseEmpty` then `wallet.commitCloseEmpty`.
- Merge batch: `wallet/src/background/privacy/begin-merge.ts`, `wallet/src/popup/privacy/MergeForm.tsx`, `wallet/src/background/privacy/merge-batch.ts`.
- Form dock labels: `send.confirm` and `closeEmpty.confirm` are “Confirm”; close-empty pick uses `common.next`. Nav titles `nav.sendApproval` (“Confirm send”) and `nav.closeEmptyConfirm` (“Confirm reclaim”) already exist and should be reused for the confirm titles.

## Intended shape

Keep pending in the service worker. Do not write pending payloads to `chrome.storage`.

For every single-transaction wallet-driven action, keep building in the existing begin / register / merge commands and enqueue `walletSend`. Add an in-memory action tag on that pending record (for example `walletAction`: `send`, `shield`, `unshield`, `privateSend`, `register`, `merge`) so the shell can set the title and omit site chrome. The tag is not read back from storage.

The shared confirm is the existing approval shell with a wallet-driven frame:

- Hide the Site row when the pending origin is `airwave:wallet` (or when the action tag is present).
- Set the page title from the action tag, using the INDEX titles.
- Set the primary button to Confirm (`common.confirm` or a dedicated confirm key) and the secondary to Back (`menu.back`).
- Leave expected changes, inspector, fee / CU, details, Sign AI, cluster mismatch, and the confirming / confirmed statuses in place.
- Wire Back to the current `onWalletSendReject` return path.

For close-empty plans and Merge of 53 or more notes, do not keep the thinner confirm UIs, and do not enqueue `walletSend`. Open the same confirm shell bound to the existing in-memory `planId` or merge `batchId`. The shell reads that plan or batch from the service worker. The expected-changes card shows the built wave totals (close-empty reclaim and plan fee, or the private merge amount plus fees). It does not call `ui.simulatePendingTx` against a single pending payload. Details list each built transaction, and each transaction has an inspector URL. Cluster-mismatch and the other existing Approve-disable rules run on every built transaction; any failure disables Confirm. Sign AI, when enabled, fills the existing slot for the wave. Confirm calls `wallet.commitCloseEmpty` or `wallet.finishMergeBatch` as today. A `walletSend` success uses the existing Confirming then Confirmed screens. A 53-note Merge does too; if a send throws after one or more wires in that wave have already broadcast, stop the remaining wires, leave the broadcast ones as sent, and show the existing send-status error. Close-empty keeps its sending and result screens. Back cancels the plan or batch (close-empty plan TTL already drops a leftover plan; merge already has `wallet.cancelMergeBatch`) and returns to the pick or form with the selection kept. A one-transaction close-empty plan uses this same shell, not a special case that keeps `CloseEmptyConfirmScreen`.

Private balance enrichment belongs in the expected-changes card for wallet-driven Shield, Unshield, private Send, and Merge. The wallet already knows the built amount and mint. Public simulation may omit that ring change. Show both public deltas and the private amount on the same card, with the same token icon and trust-shield layout.

For public Send and private Send, add a recipient row to that same card (address-book label when present, plus a shortened address). Do not add a second summary card above the expected-changes stage.

Form i18n: change the Send / Shield / Unshield / private Send / Merge build-step dock label from `send.confirm` (“Confirm”) to a Review key. Do not change the meaning of `common.confirm` or the confirm-sheet primary. Close-empty pick stays Next. The Register button label stays Register.

Site-originated `signTransaction` and `signAndSendTransaction` must not read the wallet-driven frame. They keep Site, Sign transaction, Reject, and Approve.

## During implementation

Do not start until the user asks. When they do, treat this file as direction and the INDEX as the contract. Screen layout that the INDEX does not name follows the reviewed demo. A behavior the INDEX states still wins if the demo disagrees.

Suggested tracks, only after that ask:

1. Pending action tag and shell framing (title, no site row, Confirm / Back) for `walletSend`.
2. Recipient row and private-amount enrichment on the expected-changes card.
3. Point close-empty and large Merge at the same confirm shell; remove the thinner confirm UIs.
4. Form dock Review labels and the three-locale catalog.
5. Walk the INDEX acceptance steps in the unpacked toolbar popup and in the side panel.

Existing commands stay the source of built bytes. Do not add a second builder. Do not auto-sign in any of these tracks.
