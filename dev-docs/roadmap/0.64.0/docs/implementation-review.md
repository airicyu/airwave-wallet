# Implementation review — 0.64.0 Airwave Wallet

- Date: 2026-12-08 (Asia/Hong_Kong)
- Round: **fix-2** (appended below). Earlier rounds stay. Do not renumber H1, M1, M2, L1.
- Role: implementation review (does not change code)
- Baseline: decided sentences and acceptance in [`../INDEX.md`](../INDEX.md); [`how.md`](./how.md), [`reasoning.md`](./reasoning.md), [`../HANDOFF.md`](../HANDOFF.md)
- Architecture bans: [`../../GUIDELINES.md`](../../GUIDELINES.md)
- **Verdict:** accept. No open HIGH. H1 and M2 are closed in fix-2. M1 and L1 stay closed. No MEDIUM remains. `npm run typecheck` and the named `npx tsx --test` files passed. No full-suite test command. The INDEX hand test was not walked; this review did not load the unpacked extension.

## Findings

### HIGH

#### H1 — Approval Back does not abort the open send — **closed** (fix-2)

Header Back, `onClose`, confirmed-card Back, failed-page Exit, and menu leave now abort or reject the open send and take the same broadcast ending as Reject. `leaveBatchWave` reads `batchRequestBroadcast` and calls `clearBatchSendPopup` (wave bump) before awaiting `ui.abortPending`. A successful settle calls `noteBatchBroadcast` before the 1s confirmed dismiss, so Back on that card still clears the draft and opens `home-token` after the pending record is gone. Failed-page Exit gets `broadcast` from `ui.resolvePending` when `broadcastSig` is set, and `takeRejectBroadcast` feeds `leaveBatchWave`. Menu leave awaits abort; `broadcast` or `sent > 0` clears the draft, forces a token refresh, and opens `home-token`.

INDEX decided row “Reject mid-wave”: Back on an approval from this flow is the same ending as Reject, and the open pending is rejected or aborted by the existing path. If one or more groups have been broadcast, the draft is cleared and the popup opens Tokens with a refresh. Confirm-screen Back and Reject still run before any pending exists and keep the draft.

### MEDIUM

| ID | Status | Basis |
|----|--------|--------|
| M1 | **closed** (fix-1) | Leaving `send-approval` through the subpage menu (`accounts`, `settings`, and the other menu destinations) aborts the open pending and clears the draft, but it does not clear the batch session and does not call `wallet.cancelBatchSend`. The next wallet-send success, including a later single-token `wallet.beginSend`, still sees the session and calls `wallet.queueBatchSend`. The worker returns `BATCH_NOT_READY` when that settled id is not the queued one, so this does not sign the next group today. INDEX still requires that a later public Send has no batch session and does not call `wallet.queueBatchSend`. Clear the session and cancel when navigation leaves the approval for a view outside the batch flow. |
| M2 | **closed** (fix-2) | After an approval success, `onWalletSendSuccessExit` increments `sent` and starts `wallet.queueBatchSend` without waiting. The `.then` aborts a `kind: "queued"` id and does not install it when `batchWave()` has changed or the session is gone. `leaveBatchWave` and menu leave call `clearBatchSendPopup` (wave bump) before awaiting abort, so an in-flight queue result sees a dead wave and aborts the new id instead of installing it. |

### LOW

| ID | Status | Basis |
|----|--------|--------|
| L1 | **closed** (fix-1) | `feePayerAddress` in `wallet/src/background/send/batch-pack.ts` is exported and never called. |

No GUIDELINES storage, custody-password, or `number`-for-lamports ban was broken. The plan and the draft stay out of `chrome.storage`. Pending records stay in the service worker. `WalletAction` stays `send`. Begin, confirm, queue, and cancel do not sign. Spendable math uses `BigInt`.

## Acceptance cross-check

| INDEX acceptance sentence | Result | Evidence |
|---|---|---|
| 1. Tokens-tab Send sits in the private-balance action chrome, opens the pick in list order with a checkbox before the trust shield. Token detail Send still opens the single-token form. Recycle and refresh stay in the tab header. | pass (code) | `HomeViews.tsx` renders `send.action` with `IconSend` in `.privacy-actions` only when `canWalletSendFromActiveAccount` and `!jsonRpcMissing`. `.batch-send-entry` in `send.css` (imported after `home.css`) overrides the half-width action so the single button spans the row. `BatchSendPick.tsx` lists `homeTokenRows` with a check, `TokenTrust`, `TokenIcon`, name, amount, and `usdLabel`, and does not open detail or expand members. Token detail `onSend` still navigates to `token-send`. Unpacked extension not loaded. |
| 2. Next stays disabled until a selection. Recipient is above the cards. Cards follow list order and show trust, icon, name, spendable balance and symbol, amount, 50%, All, and the slider. No percent on the card. Those controls write the field. Slider 100% matches All. Slider 50% matches 50%. | pass (code) | `BatchSendPick.tsx` disables Next at `selected.length === 0` and writes ids in `homeTokenRows` order. `BatchSendForm.tsx` puts the recipient block first. `amountForShare` is shared by 50%, All, and the slider. `sliderShare` drives the thumb from the field. `send.css` has no percent label. Unpacked extension not loaded. |
| 3. One recipient, filled without scrolling past the cards. Address book returns to the amount screen. A `.sns` name uses the public Send resolved line and resolves before submit. | pass (code) | Recipient block is above `.batch-send-cards`. `useResolvedRecipient` / `confirmForSubmit` are the public Send helpers; a refused recipient sets an error and does not call begin. `SendPickScreen` returns to `batch-send` only while the batch flag is set, and still returns to `token-send` when it is absent. Unpacked extension not loaded. |
| 4. A zero amount is omitted. One positive token uses `wallet.beginSend`. Auto-approval on confirms without the approval screen. Auto-approval off opens the existing approval. | pass (code) | Empty, zero, and unparseable amounts are skipped. `positive.length === 1` calls `beginTokenSend` and opens `send-approval` with no batch session, so the existing auto-approval path applies. Above-spendable and “no positive left” set an error and do not call begin. Worker `positiveAmountLegs` test covers the zero drop. Unpacked extension not loaded. |
| 5. Several tokens that fit in one transaction call `wallet.beginBatchSend` and take `{ kind: "single", requestId }`. No confirm screen. | pass (code + test) | Popup calls `wallet.beginBatchSend` only when more than one positive leg remains. One packed group uses `openSingleBatchSend` and does not stash. The pack test keeps two small legs in one wire. The popup opens `send-approval` without `holdBatchPlan` or `activateBatchSession`. |
| 6. A multi-transaction plan shows confirm, recipient above the legs, and creates no pending until Confirm. Each leg shows trust, icon, name, amount, and symbol. Combined accounts omit USD. Other accounts show scaled USD, omitted when `usdTotal` is absent. Reject or Back signs nothing and keeps the draft. | pass (code) | `openStashedBatchSend` inserts no pending. `BatchSendConfirm.tsx` renders `ResolvedRecipientLine` then one home-style row per leg. `confirmLegUsd` returns null for a combined account and when `usdTotal` is absent. Confirm Back, Reject, and leaving confirm call `wallet.cancelBatchSend`, clear the popup plan, and return to the amount screen without clearing the draft. No intro sentence. Unpacked extension not loaded. |
| 7. After Confirm, each transaction opens the existing approval, one at a time. Auto-approval signs each without an extra tap. The last success returns to Tokens and refreshes balances. | pass (code) | Confirm queues only the first group, then `activateBatchSession` (`sent` 0, `groupCount` from `groups.length`) and opens `send-approval`. Each success adds one to `sent` and calls `wallet.queueBatchSend` only while `sent < groupCount`, replacing the request id in place. The last success does not queue, clears the session and the draft, sets `setHomeAssetsForce(true)`, and opens `home-token`. The shell’s existing auto-approval runs on each new pending. `noteBatchSendSettled` marks the stash `done` when the last pending confirms. Unpacked extension not loaded. Back during this wave is the Reject ending (H1 closed in fix-2). |
| 8. Rejecting a later transaction leaves earlier broadcasts, drops unsent groups, and returns to Tokens with a refresh. Rejecting the first leaves the amount draft. | pass (code) | Reject still runs only after the shell has rejected the pending. `takeRejectBroadcast` raises a first-group reject that already has `broadcastSig` to the same ending as Back: clear the draft, refresh, and open `home-token`. A first reject before any broadcast keeps the draft and returns to `batch-send`. Header Back and menu leave use `batchRequestBroadcast` or the abort `broadcast` flag the same way. `wallet.cancelBatchSend` deletes only the stashed unsent groups. Unpacked extension not loaded. |
| 9. A plan whose SOL amount fits one reserve but not one reserve per transaction fails before any pending record exists. | pass (code + test) | `batchIsSolvent` is reserve times `groupCount`, plus the SOL transfer and missing ATA rent. `handleBeginBatchSend` returns `INSUFFICIENT_FUNDS` before `openSingleBatchSend` / `openStashedBatchSend`. The unit test covers one reserve versus two groups, and a missing rent lamport. The amount-screen All control still subtracts one reserve in `batchSpendableRaw`. |
| 10. Lock clears a stashed plan. A later queue for that id does not sign. | pass (code + test) | `clearUnlockedMemory` calls `clearBatchSends`. The popup lock effect clears the batch session. `queueStashedBatchSend` on a cleared id returns `BATCH_NOT_READY` and does not call the build function. The named test covers that. An approval already queued before lock is still a normal `walletSend`; that is outside this sentence. |

## Test results

No full-suite test command.

From `wallet/`, 2026-12-08:

- `npm run typecheck` — passed (`tsc --noEmit`, no errors).
- `npx tsx --test src/background/send/batch-pack.test.ts src/background/send/batch-send-stash.test.ts` — passed, 9 tests, 0 failed. Covered: one wire for two small legs, split above 1232 with whole legs in order, a leg that does not fit an empty group, `batchIsSolvent` one-reserve / two-group / missing rent, zero omitted, `kind: "single"` with `walletAction` `send` and no stash, `kind: "batch"` with an empty pending map, idempotent queue while that request is pending, cancel-before-queue then `BATCH_NOT_READY`, and `clearBatchSends` then a later queue that does not build or insert.

The named tests call the pack and stash functions. They do not call `resolvePending`, and they do not assert a repeated `settledRequestId`. That repeat is implemented in `queueStashedBatchSend` (the stored result is returned and the builder is not called again).

INDEX hand test (unlocked wallet, Tokens-tab Send, one-transaction and multi-transaction popup flows, token detail Send afterward): **not run**. This review did not load the unpacked extension.

fix-2 re-ran the same two commands from `wallet/` on 2026-12-08. Both passed again. The hand test was not run. Detail is in the fix-2 round.

## Fix tracker

| ID | Grade | Status | Where it closed |
|----|-------|--------|-----------------|
| H1 | HIGH | closed | fix-2. `leaveBatchWave` in `wallet/src/popup/approval/ApprovalHost.tsx`; `noteBatchBroadcast` in `wallet/src/popup/state/usePopupAppState.ts`; `takeRejectBroadcast` in `wallet/src/approval/shell/flow.ts`; menu leave in `wallet/src/popup/state/usePopupNavigation.ts` |
| M1 | MEDIUM | closed | fix-1. `navigateTo` in `wallet/src/popup/state/usePopupNavigation.ts` |
| M2 | MEDIUM | closed | fix-2. Wave bump before the abort await in `leaveBatchWave` and menu leave; dead-wave abort in `onWalletSendSuccessExit` |
| L1 | LOW | closed | fix-1. `feePayerAddress` is gone from `wallet/src/background/send/batch-pack.ts` |

## Prior rounds

| Round | Date | Conclusion |
|-------|------|------------|
| initial | 2026-12-08 | Open HIGH (H1). Named tests passed. Hand test not walked. |
| fix-1 | 2026-12-08 | H1 and M2 still open. M1 and L1 closed. Named tests passed. Hand test not walked. |
| fix-2 | 2026-12-08 | H1 and M2 closed. No open HIGH. No open MEDIUM. Named tests passed. Hand test not walked. |

## fix-1

Date: 2026-12-08 (Asia/Hong_Kong). Working tree. Product code was not changed in this review. The initial round stays above. IDs are not renumbered.

### H1 — open

Review Back and confirming Back now abort the open send. `ApprovalHost` header Back and `onClose` call `leaveBatchWave` with the open request id. That function awaits `ui.abortPending` before `syncWalletSendAbortId(null)` and `setActiveWalletSendRequestId(null)`. For a `walletSend` that still has `broadcastSig`, `ui.abortPending` returns `{ done: true, broadcast: true }`. `leaveBatchWave` then treats the wave as already broadcast (`Math.max(sent, 1)`), clears the draft, refreshes, and opens `home-token`. Reject still goes through the shell: `resolvePending("reject")` awaits `ui.resolvePending`, `finishWalletSendUserAbort` runs, then `onWalletSendReject` calls `leaveBatchWave` with a null request id, so Reject does not abort a second time. A first-group Reject before any broadcast still keeps the draft.

That does not cover Back on the confirmed card of the first group. `session.sent` stays 0 until `onWalletSendSuccessExit`, and that callback is the 1s confirmed-card dismiss in `enterWalletSendConfirmedPage`. By then `waitConfirmOnly` has already removed the pending and cleared `broadcastSig`. Abort of that id finds no pending and returns `{ ok: true }` with no `broadcast` field, so `leaveBatchWave` keeps the draft and opens `batch-send`. The dismiss timer still fires. The session is already clear, so the success exit takes the public-send home path and does not call `clearBatchDraft`. The popup ends on Tokens with the amount draft still in memory, and the same legs can be submitted again.

The same `sent === 0` blind spot remains on the failed-page Exit after a chain failure. That button calls `resolvePending("reject")`. The signature is already in `broadcastSig`, but Reject passes a null id, and `sent` is still 0, so the draft stays. Header Back on that same failed page does see `broadcast` and takes the home ending. Back and Reject are not the same ending once a first-group signature exists and `sent` has not moved.

Menu leave from `send-approval` does not read the abort `broadcast` flag either. It keeps the draft whenever `sent` is 0. That is the same first-group hole; the session itself is cleared (M1).

### M1 — closed

`navigateTo`, when `current` is `send-approval`, `next` is a different view, and `readBatchSession()` is set, reads `heldBatchId()` and `sent`, calls `clearBatchSendPopup()`, sends `wallet.cancelBatchSend`, and only then runs the existing `abortWalletSendOnPopupUnload`. A later public Send no longer sees a batch session, so it does not call `wallet.queueBatchSend`. `leaveBatchWave` clears the session before its own `navigateTo`, so Back does not cancel a second time inside this block.

Draft clearing on this path follows `sent > 0` only. The later “leave the batch flow” check sees a null session and does not clear the draft. A first group that has already broadcast still has `sent === 0`, so the menu keeps that draft. That remainder is the H1 hole above, not a session that still queues the next group.

### M2 — open

`onWalletSendSuccessExit` captures `batchWave()` before `wallet.queueBatchSend`. The `.then` aborts a `kind: "queued"` request id and does not install it when `batchWave()` has changed or `readBatchSession()` is null. `clearBatchSendPopup` increments the wave. `cancelStashedBatchSend` still only deletes the stash; it does not remove a pending the queue already inserted.

`leaveBatchWave` clears that wave only after its `ui.abortPending` await returns. If the queue response is handled during that await, the session is still the same wave, so `.then` installs the new id and `syncWalletSendAbortId` stores it. The abort continuation then sets the abort id and the active request id to null and navigates away. Nothing aborts the id that was just installed. This is the window where the queue handler has already resumed and sent its response before the abort message runs, which is the end of an in-flight `queueBatchSend`, not the whole RPC wait. Back earlier in that wait still clears the wave first, and the later `.then` aborts the new pending.

The queued `walletSend` that loses this race stays pending until the existing timeout. It is not removed by cancel.

### L1 — closed

`feePayerAddress` is not in the repo. `batch-pack.ts` still exports `packGroupsByWire`, `measureWalletSendWireBytes`, and `batchIsSolvent`.

### Commands

No full-suite test command. From `wallet/`, 2026-12-08:

- `npm run typecheck` — passed (`tsc --noEmit`, exit 0).
- `npx tsx --test src/background/send/batch-pack.test.ts src/background/send/batch-send-stash.test.ts` — passed, 9 tests, 0 failed.

INDEX hand test (unlocked wallet, Tokens-tab Send, one-transaction and multi-transaction popup flows, token detail Send afterward): **not run**. This review did not load the unpacked extension.

## fix-2

Date: 2026-12-08 (Asia/Hong_Kong). Working tree. Product code was not changed in this review. Earlier rounds stay above. IDs are not renumbered.

### H1 — closed

Review Back and confirming Back still abort the open send. `leaveBatchWave` in `wallet/src/popup/approval/ApprovalHost.tsx` now reads `batchRequestBroadcast(openRequestId)` and calls `clearBatchSendPopup()` before `await` of `ui.abortPending`. `clearBatchSendPopup` drops the session and increments `batchWave`. The abort result’s `broadcast` flag is OR-ed with that earlier read. `finished > 0` calls `clearBatchDraft`, `setHomeAssetsForce(true)`, and `navigateTo("home-token")`. `finished === 0` returns to `batch-send` and keeps the draft. Reject still goes through the shell first, then `leaveBatchWave` with a null request id.

Confirmed-card Back of the first group is covered. `waitConfirmOnly` still removes the pending and clears `broadcastSig` before `notify.settled`. `usePopupAppState` notes the id when the settled message matches the active wallet-send id and `notice.ok` or `notice.error === "BROADCAST_UNCONFIRMED"`. Success does not clear that active id. The approval shell enters the confirmed page from the same settled message and schedules the 1s dismiss in `scheduleWalletSendConfirmedDismiss`. The note is therefore set before that dismiss. Back reads it into `known` before `clearBatchSendPopup` wipes `seenBroadcast`. Abort of the missing pending returns `{ ok: true }` with no `broadcast` field, and `known` still makes `finished` at least 1, so the draft is cleared and the popup opens `home-token`. The dismiss can still fire. The session is already clear, so `onWalletSendSuccessExit` takes the public-send path, does not call `wallet.queueBatchSend`, and does not write the draft back.

Failed-page Exit matches Back once a signature exists. Chain failure in `waitConfirmOnly` calls `notify.progress` and returns without `removePending` or `clearWalletSendState`, so `broadcastSig` is still set. Exit calls `resolvePending("reject")`. For a `walletSend` reject, `ui.resolvePending` in `wallet/src/background/handlers/ui-handlers.ts` returns `{ done: true, broadcast }` from `broadcastSig` and runs `finishWalletSendUserAbort`. `resolvePending` in `wallet/src/approval/shell/flow.ts` stores that flag in `lastRejectBroadcast` before `walletSendRejectExit`. `onWalletSendReject` calls `takeRejectBroadcast` and passes `Math.max(sent, 1)` with a null id, so it does not abort a second time. `leaveBatchWave` then clears the draft and opens `home-token`. Header Back on that same page awaits `ui.abortPending`, which reads the same `broadcastSig` and returns `broadcast: true`. A failure before `broadcastSig` is set (`SEND_BROADCAST_FAILED` and the invalid-transaction progress paths) keeps `broadcast` false and `sent === 0` on both buttons, so both keep the draft and return to `batch-send`.

Menu leave awaits abort. In `navigateTo`, when `current` is `send-approval`, `next` is a different view, and `readBatchSession()` is set, the block reads `batchRequestBroadcast` for `activeWalletSendRequestId`, calls `clearBatchSendPopup()`, cancels the stash, and nulls the active id. The async continuation then awaits `ui.abortPending` for the captured id. If `broadcast` or `sent > 0`, it calls `clearBatchDraft`, `setHomeAssetsForce(true)`, and `navigateTo("home-token")` when the view is not already Tokens. The later batch-draft check sees a null session, so it does not clear a first group that has not broadcast. That keeps the amount draft only when nothing has been broadcast. `leaveBatchWave` still clears the session before its own `navigateTo`, so Back does not cancel a second time inside this block. The following unload abort sees a null active id and does not run.

### M2 — closed

`onWalletSendSuccessExit` still captures `batchWave()` and starts `wallet.queueBatchSend` without waiting. The `.then` aborts a `kind: "queued"` request id and does not install it when `batchWave()` has changed or `readBatchSession()` is null. It does not call `setActiveWalletSendRequestId` on that path, so `ApprovalHost` does not remount the new id and the shell does not auto-approve it.

`leaveBatchWave` and the menu block both call `clearBatchSendPopup()` before their abort await. That is the fix-1 window: a queue response handled during the await now sees a dead wave and aborts the new id instead of installing it and then nulling the abort id. `cancelStashedBatchSend` still only deletes the stash. The `.then` abort is what removes the inserted `walletSend`. `queueStashedBatchSend` inserts that pending before it returns `{ kind: "queued", requestId }`, so the abort runs against a record that is already in the pending map.

Back earlier in the queue wait still bumps the wave before the response, and the later `.then` aborts rather than installs. If the response is installed before Back, the host `key` is the new id and Back aborts that open id through `leaveBatchWave`. `sent` was already incremented, so the ending still clears the draft.

### L1 — closed

`feePayerAddress` is not in the repo. Unchanged from fix-1.

### Commands

No full-suite test command. From `wallet/`, 2026-12-08:

- `npm run typecheck` — passed (`tsc --noEmit`, exit 0).
- `npx tsx --test src/background/send/batch-pack.test.ts src/background/send/batch-send-stash.test.ts` — passed, 9 tests, 0 failed.

INDEX hand test (unlocked wallet, Tokens-tab Send, one-transaction and multi-transaction popup flows, token detail Send afterward): **not run**. This review did not load the unpacked extension.
