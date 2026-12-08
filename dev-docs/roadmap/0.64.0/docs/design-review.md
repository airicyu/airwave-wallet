# Design review — 0.64.0 Airwave Wallet

- Date: 2026-12-08 (Asia/Hong_Kong)
- Round: **fix-3** (earlier rounds kept below; IDs are not renumbered)
- Role: design review (does not edit INDEX / HOW / reasoning / HANDOFF / code; this file is not the contract)
- Baseline: decided sentences and acceptance in [`../INDEX.md`](../INDEX.md); [`how.md`](./how.md) is direction only; [`reasoning.md`](./reasoning.md); [`../HANDOFF.md`](../HANDOFF.md). Parent [0.63.0](../../0.63.0/INDEX.md) is shipped and stays a different product (sign-failure sheet). Wallet-driven auto-approval stays the shipped 0.61.0 path this INDEX names for a `walletSend` with `walletAction` `send`. [`../../backlog/INDEX.md`](../../backlog/INDEX.md) has no batch-send item; unscheduled backlog is not a requirement. The concept demo is a reference sketch. This review does not grade its spacing or demo-only copy.
- Architecture bans: [`../../GUIDELINES.md`](../../GUIDELINES.md) section 4. This proposal does not override them.
- Current-code sample: `wallet/src/popup/HomeViews.tsx`, `wallet/src/popup/state/usePopupAppState.ts`, `wallet/src/popup/state/usePopupNavigation.ts`, `wallet/src/popup/approval/ApprovalHost.tsx`, `wallet/src/popup/send/send-logic.ts`, `wallet/src/shared/send/wallet-send-eligibility.ts`, `wallet/src/background/home-tokens/home-token-rows.ts`, `wallet/src/background/send/wallet-finish-send.ts`, `wallet/src/background/session/session.ts`
- **Verdict:** no open HIGH. The proposal is feasible. The design gate passes. L7 is closed in INDEX Acceptance 6. No finding is open.

One Tokens-tab Send entry, a pick in list order, one recipient, and a service-worker split is one product. One positive amount stays on `wallet.beginSend`. Two or more positive amounts call `wallet.beginBatchSend`. One packed transaction uses the existing public Send approval, including auto-approval. Two or more transactions show the confirm screen before any pending record, then one `walletSend` approval at a time. The session set after the first successful queue is `{ batchId, sent, groupCount }`. `sent` starts at 0. Each approval success adds one and calls `wallet.queueBatchSend` only while `sent < groupCount`. The last success does not call queue, clears the session, refreshes, and opens `home-token`. The settle path marks that last group `done`. An account change and a lock clear the popup session. A combined confirm leg omits USD. Every other account shows that amount’s USD and omits it when the home row has no USD. Product omits empty, zero, and unparseable amounts. Acceptance 6 matches the decided More than one transaction row.

## Findings (this round)

Closed = written into INDEX, HOW, reasoning, or HANDOFF. Open = the contract still diverges. Non-blocking = record only.

### HIGH

#### H1 — Last success cannot be told from an earlier one — **closed**

INDEX Later transactions and HOW `batch-send-session.ts` set the session after the first successful queue to `{ batchId, sent, groupCount }`. `groupCount` is `groups.length`. `sent` starts at 0. Each approval success adds one to `sent` and calls `wallet.queueBatchSend` only when `sent < groupCount`. When `sent === groupCount`, that success does not call `wallet.queueBatchSend`. INDEX also clears the session, forces a token refresh, and opens `home-token`. HOW `ApprovalHost` says that last success opens Tokens and does not call queue. For two or more groups, the queue that starts the last group still happens on the previous success, while `sent` is below `groupCount`. The fix-1 problem text is under Round fix-1.

### MEDIUM

| ID | Status | Basis |
|----|--------|-------|
| M1 | closed | INDEX Confirm, Later transactions, Reject mid-wave, and Lock. HOW `ApprovalHost`. Session clears on confirm abandon, approval Reject or Back, last success, and mid-wave reject. The last success does not call `wallet.queueBatchSend`. A later queue returns the stored `{ kind: "done", sent }` or `BATCH_NOT_READY`, inserts no pending, and does not sign. |
| M2 | closed | INDEX Zero amounts and Recipient. Empty, zero, and unparseable amounts are omitted. An amount above that card’s spendable, or a recipient `useResolvedRecipient` would refuse, does not call `wallet.beginSend` or `wallet.beginBatchSend`. Worker errors insert no pending record. |
| M3 | closed | INDEX Spendable, Cards, and Pick. 50%, All, the slider, and the card balance use `homeTokenRowForSendBalance` then `maxSendAmount`. The pick still lists `homeTokenRows`. |
| M4 | closed | INDEX Rebuild. HOW `ApprovalHost`. A rebuild over 1232 bytes, or a failed per-group solvent check, inserts no pending and takes the mid-wave ending. |
| M5 | closed | INDEX Recipient and Account. HOW `SendPickScreen` and the account sentence. Address-book Back and a chosen row return to the amount screen. An account change clears the draft and leaves the batch views. Cancel and the session clear are M8, now closed. |
| M6 | closed | HOW Checks, Track 2. After `clearBatchSends`, `wallet.queueBatchSend` for the old id inserts no pending record and does not sign. The hand test stays the one popup path. |
| M7 | closed | HOW service worker: `runWalletSendAfterApprove` marks the stash `done` when the settled `requestId` is the one stored on the queued batch and that group is the last, and it inserts no further pending. The popup still does not call `wallet.queueBatchSend`. INDEX Later transactions says settling that last pending marks the stash `done` with the broadcast count. |
| M8 | closed | INDEX Account: an active-account change clears the draft and the session, calls `wallet.cancelBatchSend` while a `batchId` is still held, and the existing leave still aborts the open pending. INDEX Lock: the same lock clears the popup batch session, and a later public Send has no session, so it does not call `wallet.queueBatchSend`. HOW `ApprovalHost` lists both clears and the same cancel. |
| M9 | closed | INDEX More than one transaction: a combined account omits the confirm USD. Every other account scales that row’s `usdTotal` by the sent raw amount over that row’s raw balance, and omits USD when `usdTotal` is absent. Reasoning states the combined omit. |

### LOW

| ID | Status | Basis |
|----|--------|-------|
| L1 | closed | INDEX acceptance 5 names `wallet.beginBatchSend` and `{ kind: "single", requestId }`. |
| L2 | closed | HOW `BeginBatchSendResult` types `groups` as a tuple of two groups plus a rest, and INDEX says kind `batch` has at least two groups. |
| L3 | closed | INDEX Strings. The amount and confirm primaries reuse `send.confirm`. The confirm secondary reuses `approval.reject`. Header Back is the Back already named on confirm. |
| L4 | closed | INDEX Amount. The slider thumb shows the field’s share of spendable, including after the user types a value. |
| L5 | closed | HOW Tracks and Checks split Track 1 and Track 2. Track 1’s checks can pass before the confirm screen exists. |
| L6 | closed | INDEX Product: submit omits a card whose amount is empty, zero, or unparseable. An amount above that card’s spendable stays on the amount screen and sends nothing. |
| L7 | closed | INDEX Acceptance 6. A combined account omits the USD. Every other account shows that amount’s USD, and omits it when the home row has no USD. That matches More than one transaction: a combined account omits the right side; every other account shows that amount’s USD, scaled from `usdTotal`, and omits it when `usdTotal` is absent. |

## Acceptance cross-check

| Acceptance sentence | Testable at design level | Gap |
|---------------------|--------------------------|-----|
| 1. Tokens-tab Send uses the private-balance action chrome, opens the pick in list order with a checkbox in front of the trust shield, and leaves token-detail Send, recycle, and refresh where they are. | Yes. The button is `.privacy-actions` / `.token-detail-action`, gated by `canWalletSendFromActiveAccount` and the same RPC check that shows refresh. | None. |
| 2. Next starts disabled. Cards follow list order and show the shield, icon, name, balance, amount, 50%, All, and the slider, with no percent. Those three controls write one field. Slider 100% matches All. Slider 50% matches 50%. | Yes. | None. M3 and L4 are in the decided rows. |
| 3. One recipient sits above the cards. The address book returns to the amount screen. A `.sns` name shows the public Send resolved line and resolves before submit. | Yes. `useResolvedRecipient` and `ResolvedRecipientLine` already do the public Send half. | None. M5 is in Recipient and Account. |
| 4. A zero amount is omitted. One positive token uses `wallet.beginSend`. Auto-approval on confirms without the approval screen. Auto-approval off opens the existing approval. | Yes. `autoApproveWalletSend` already signs a wallet-driven `walletSend` when the approval shell loads and `walletAutoApprovalEnabled !== false`. | None. M2 is in Zero amounts and Recipient. The shell still mounts; the review UI is what stays hidden, as it does for public Send today. |
| 5. Several tokens that fit in one transaction call `wallet.beginBatchSend` and take the `{ kind: "single", requestId }` path. No confirm screen. | Yes. Watch for one `walletSend`, `walletAction` `send`, and no `batch-send-confirm`. | None. |
| 6. A multi-transaction plan shows the confirm screen, recipient above the legs, and creates no pending record until Confirm. Each leg shows the shield, icon, name, amount sent, and symbol. A combined account omits the USD. Every other account shows that amount’s USD, and omits it when the home row has no USD. Reject or Back signs nothing and keeps the draft. | Yes. Begin returns `{ kind: "batch" }` with an empty pending map. | None. This matches More than one transaction. |
| 7. After Confirm, each transaction opens the existing approval, one at a time. Auto-approval signs each without an extra tap. The last success returns to Tokens and refreshes. | Yes. The session carries `groupCount`, and the last settle marks the stash `done`. | None. The non-last success stays on `send-approval` and replaces `requestId` without `navigateTo`, so today’s leave abort does not fire. |
| 8. Rejecting a later transaction leaves earlier broadcasts, drops unsent groups, and returns to Tokens with a refresh. Rejecting the first leaves the amount draft. | Yes. | None. An account change during this wave cancels the stash and clears the session. |
| 9. A SOL amount that covers one reserve and not one reserve per transaction fails before any pending record. | Yes. `batchIsSolvent` is false for two groups at that balance. The All control still subtracts one reserve. | None. The amount screen stays up with the draft. |
| 10. Lock clears a stashed plan. A later queue for that id does not sign. | Yes. The worker result is specified, and Track 2 asserts `clearBatchSends`. | None. Lock also clears the popup session, so a later public Send does not call `wallet.queueBatchSend`. |

Hand test is one popup path: one transaction, then a batch, with token-detail Send still working afterward. No `test-web` change. No full-suite command. `npm run typecheck` and `npx tsx --test` on the two new batch-send files match a version that does not touch the dApp. Acceptance 9 is in those unit checks. Acceptance 10 is the Track 2 `clearBatchSends` assertion.

## Current-code sample

Current code not yet doing this version is not a design HIGH. There is no `wallet.beginBatchSend`, no batch stash, and no Tokens-tab Send row.

- Tokens and private balances share `home-token`. Recycle and refresh already sit in `.section-head-actions`. Refresh is hidden when `jsonRpcMissing` is set. `.privacy-actions` and `.token-detail-action` exist on token detail and on the private-balance panel. The Tokens list itself has no Send button. Token detail Send navigates to `token-send`.
- `halfSendAmount` halves the raw balance. `maxSendAmount` subtracts one `solReserveLamports` for SOL and returns the full raw balance otherwise. The batch card must not call `halfSendAmount`. That difference is the decided Spendable row.
- `homeTokenRowForSendBalance` returns the row unchanged for a single account. For a combined account it copies the member `uiAmountLabel`, clears `members` and `balanceRaw`, and leaves `usdTotal` as whatever was on the merged row. `mergeMultiOwnerRows` sets that `usdTotal` from the sum of the owners and leaves `balanceRaw` from the first owner template. `maxSendAmount` then uses `tokenBalanceRawFromRow`, which parses `uiAmountLabel` once `balanceRaw` is gone. That is the public-send slice the Spendable row requires. The confirm row now omits USD for a combined account, so that summed `usdTotal` is not the confirm price.
- `handleBeginSend` loads rows for the signing pubkey only, builds one version-1 transaction, and inserts one `walletSend` pending with origin `airwave:wallet` and `walletAction` `send`. Begin errors are `{ code }` values such as `INSUFFICIENT_FUNDS` and `INVALID_PAYLOAD`, returned on the command error channel (`ok: false`), separate from the success result. `BATCH_NOT_READY` fits that same channel. The HOW success union staying `queued | done` matches that split.
- `encodeWireTransaction` is the `@solana/kit` encoder. A null signature still occupies the signature slot. Close-empty's cap is 1232. `buildWalletSendTransaction` also simulates and sets the compute-budget instructions, so a later rebuild can change the length. INDEX Rebuild now names that failure.
- `ApprovalHost` has no batch session. Public Send success clears the request id before `navigateTo("home-token")`, so that success path does not take the leave abort. `navigateTo` aborts the open pending when the current view is `send-approval`, the next view is different, and the request id is still set. A non-last batch success has to replace `requestId` on the same view. `ApprovalHost` is keyed by `requestId`, so the replacement remounts the shell. `autoApproveWalletSend` runs when the shell loads. After a successful settle, `removePending` has already run, so a late `ui.abortPending` for that id is a no-op.
- `runWalletSendAfterApprove` settles a `walletSend` through `notify.settled` after broadcast and removes the pending. It does not read a batch plan yet. The contract now says this path marks the stash `done` when the settled `requestId` is the queued batch’s last group.
- An `activeAccountId` change in `usePopupAppState` already navigates home from `token-send`, `send-approval`, and the other listed flows. The three batch views are absent from that list today. The top bar, including the account chip, is hidden on `send-approval`. Leaving `send-approval` aborts the pending. The contract now also clears the batch session and calls `wallet.cancelBatchSend` while a `batchId` is held. Lock shows `LockedScreen` without changing `currentView`, and `clearUnlockedMemory` today clears unlock material only. The contract now clears the batch stash and the popup session on that same lock.
- `SendPickScreen` consumes the private-send flag, then writes the public Send draft and returns to `token-send`. Back follows that flag for private Send and otherwise uses parent `token-send`. The batch flag is specified and not built.
- The batch draft and the stash are specified as memory. Home rows carry `usdTotal` for the balance they were built from and tell callers not to parse `usdLabel`.
- Command failures already use `error.code`. The dock already has `secondaryLabel`. Merge uses `approval.reject` there. The confirm secondary can use that slot.

## Fix tracker

| ID | Grade | Status | Where it closes |
|----|-------|--------|-----------------|
| H1 | HIGH | closed | INDEX Later transactions and HOW `batch-send-session.ts`: `{ batchId, sent, groupCount }`, `sent` starts at 0, queue only while `sent < groupCount`. |
| M1 | MEDIUM | closed | INDEX Confirm, Later transactions, Reject mid-wave, and Lock. HOW `ApprovalHost`. |
| M2 | MEDIUM | closed | INDEX Zero amounts and Recipient. |
| M3 | MEDIUM | closed | INDEX Spendable, Cards, and Pick. |
| M4 | MEDIUM | closed | INDEX Rebuild. HOW `ApprovalHost`. |
| M5 | MEDIUM | closed | INDEX Recipient and Account. HOW `SendPickScreen`. |
| M6 | MEDIUM | closed | HOW Checks, Track 2, `clearBatchSends`. |
| M7 | MEDIUM | closed | HOW service worker: `runWalletSendAfterApprove` marks the last queued group `done`. INDEX Later transactions. |
| M8 | MEDIUM | closed | INDEX Account and Lock, and HOW `ApprovalHost`: account change cancels and clears the session; lock clears the popup session. |
| M9 | MEDIUM | closed | INDEX More than one transaction: combined confirm legs omit USD. Reasoning states the same omit. |
| L1 | LOW | closed | INDEX Acceptance 5 |
| L2 | LOW | closed | HOW `BeginBatchSendResult` |
| L3 | LOW | closed | INDEX Strings |
| L4 | LOW | closed | INDEX Amount |
| L5 | LOW | closed | HOW Tracks and Checks |
| L6 | LOW | closed | INDEX Product, the submit sentence |
| L7 | LOW | closed | INDEX Acceptance 6 |

## Prior rounds

| Round | Date | Conclusion |
|-------|------|------------|
| initial | 2026-12-08 | No open HIGH. The proposal is feasible. The design gate passes. M1–M6 should be written into the contract before those paths are built. |
| fix-1 | 2026-12-08 | Feasible. M1–M6 and L1–L5 are closed in INDEX or HOW. Gate blocked on H1. M7, M8, and M9 should be written with it. L6 is non-blocking. |
| fix-2 | 2026-12-08 | Feasible. H1, M7, M8, M9, and L6 are closed. No open HIGH. The design gate passes. L7 is non-blocking. |
| fix-3 | 2026-12-08 | Feasible. L7 is closed. No open HIGH. No open MEDIUM. The design gate passes. |

## Round initial

Preserved from the first pass. Status words below are the initial round. The living status is the tables above.

- Date: 2026-12-08 (Asia/Hong_Kong)
- Round: **initial**
- **Verdict:** no open HIGH. The proposal is feasible. The design gate passes. M1–M6 stay open and should be written into the contract before those paths are built.

One Tokens-tab Send entry, a pick in list order, one recipient, and a service-worker split is one product. One positive amount stays on `wallet.beginSend`. Two or more positive amounts call `wallet.beginBatchSend`. One packed transaction uses the existing public Send approval, including auto-approval. Two or more transactions show the confirm screen before any pending record, then one `walletSend` approval at a time. Reasoning names the dropped alternatives: a legs array on `wallet.beginSend`, a recipient per card, a stashed wire, a popup-side split, and the token-detail 50% rule. HOW stays inside that scope. Tracks 1 and 2 match the INDEX split.

### HIGH

None this round.

### MEDIUM

| ID | Status | Basis |
|----|--------|--------|
| M1 | open | The popup session and the service-worker stash do not share one ending. INDEX clears the session only on last success, and `clearUnlockedMemory` clears the stash and the cancel receipt. Reject, Back, and the "already broadcast" return home clear the draft or call `wallet.cancelBatchSend` without saying the session is cleared. HOW's `ApprovalHost` reads that session before today's success and reject paths, and today's public Send success goes home. A session left set routes that later success into `wallet.queueBatchSend`. HOW also returns `{ kind: "done", sent }` and, in the checks, `BATCH_NOT_READY`, while INDEX says the last success does not call `wallet.queueBatchSend`. Lock: the session is cleared when confirm is abandoned, when an approval from this flow is rejected or goes Back, when the last success opens Tokens, and when a mid-wave reject opens Tokens. Back on that approval is the same ending as Reject. The last settled id, cancel, and `clearUnlockedMemory` all freeze that `batchId`. A later `wallet.queueBatchSend` returns the stored `{ kind: "done", sent }` or `BATCH_NOT_READY`, inserts no pending record, and does not sign. |
| M2 | open | "Zero or invalid" is omitted, and no remaining positive amount is an error. An amount above spendable is neither of those. Public Send today sends that amount to the worker, which returns `INSUFFICIENT_FUNDS`. Reading "invalid" as "drop the card" would, with auto-approval on, sign the other legs and skip the one the user overfilled. Lock: empty, zero, and unparseable amounts are omitted. An amount above that card's spendable, or a recipient `useResolvedRecipient` would refuse, does not call `wallet.beginSend` or `wallet.beginBatchSend`. The amount screen keeps the draft and shows the error. A worker error (`INSUFFICIENT_FUNDS`, `INVALID_PAYLOAD`, and the existing begin-send codes) does the same and inserts no pending record. |
| M3 | open | Spendable is `maxSendAmount` for SOL and the row's full raw balance otherwise, and the card shows `uiAmountLabel`. For a combined account, `canWalletSendFromActiveAccount` is true and the home row's raw balance is the member sum. Public Send spends `homeTokenRowForSendBalance`, the main member only, and the worker builds for that member's pubkey. All on the summed row asks the signer for tokens the Account decision says this version will not take from the other members. Lock: 50%, All, the slider, and the card's right-hand balance use that public-send slice. The pick still lists `homeTokenRows` in list order and still does not expand members. |
| M4 | open | Each queue rebuilds one group and asserts the wire is still at most 1232 bytes. Group membership stays the split chosen at begin. A live ATA change or a larger compute-budget instruction can fail that assert, and a live balance can fail the per-group solvent re-check. The contract names the assert and the re-check, and names no result. Lock: that queue inserts no pending record and does not repack the other groups. The popup then takes the mid-wave reject ending: unsent groups are dropped, the draft stays only when nothing has been broadcast, and a broadcast already made returns to Tokens with a refresh. |
| M5 | open | A chosen address-book row returns to the amount screen. `send-pick`'s back parent is `token-send`, and the private-send flag is what also overrides Back. HOW's batch flag says the chosen row returns to `batch-send` and does not say Back does. An active-account change already sends `token-send` home and clears that draft; the new batch views are outside that list, and the SOL id is the same on every account. Lock: while the batch return flag is set, Back and a chosen row both return to the amount screen and keep the batch draft. Changing the active account clears that draft and leaves the batch views, the same way `token-send` already returns home. |
| M6 | open | Acceptance 10 is a human-observable outcome and is absent from the hand test and from the HOW checks. Those checks cover cancel-before-queue and `BATCH_NOT_READY`. They do not cover `clearBatchSends` from `clearUnlockedMemory`. Add one assertion: after that clear, `wallet.queueBatchSend` for the old id inserts no pending record and does not sign. The hand test stays the one popup path already written. |

### LOW

| ID | Status | Basis |
|----|--------|-------|
| L1 | open | Acceptance 5 says several tokens that fit take "that same one-transaction path" after acceptance 4 has named `wallet.beginSend`. The decided table uses `wallet.beginBatchSend` and `{ kind: "single" }` for that case. One clause on acceptance 5 should name that command and that result. |
| L2 | open | The `groups` tuple is a non-empty list of groups. Kind `batch` is at least two groups, and kind `single` is the one-group result. The type should require two groups. |
| L3 | open | Pick's primary label is `send.batchNext`. The amount screen and the confirm screen have no dock sentence. State that both primaries reuse `send.confirm`, and that the confirm secondary reuses `approval.reject`. Header Back is the Back already named on confirm. |
| L4 | open | The amount field is the source of truth, and 50%, All, and the slider write it. The slider thumb is not required to follow a typed value. One clause: the thumb shows the field's share of spendable. |
| L5 | open | Track 2's stash checks sit in the same check list as Track 1. Track 1 has no check that can pass before Track 2 exists. One line per track is enough. |

### Acceptance cross-check (initial)

| Acceptance sentence | Testable at design level | Gap |
|---------------------|--------------------------|-----|
| 1. Tokens-tab Send uses the private-balance action chrome, opens the pick in list order with a checkbox in front of the trust shield, and leaves token-detail Send, recycle, and refresh where they are. | Yes. The button is `.privacy-actions` / `.token-detail-action`, gated by `canWalletSendFromActiveAccount` and the same RPC check that shows refresh. | None. |
| 2. Next starts disabled. Cards follow list order and show the shield, icon, name, balance, amount, 50%, All, and the slider, with no percent. Those three controls write one field. Slider 100% matches All. Slider 50% matches 50%. | Yes. | M3 for a combined account's balance. L4 for the thumb after typing. |
| 3. One recipient sits above the cards. The address book returns to the amount screen. A `.sns` name shows the public Send resolved line and resolves before submit. | Yes. `useResolvedRecipient` and `ResolvedRecipientLine` already do the public Send half. | M5 for Back on `send-pick` and for an account switch. |
| 4. A zero amount is omitted. One positive token uses `wallet.beginSend`. With auto-approval on, that send confirms without the approval screen. With it off, the existing approval screen opens. | Yes. `autoApproveWalletSend` already signs a wallet-driven `walletSend` when the approval shell loads and `walletAutoApprovalEnabled !== false`. | M2 for an amount above spendable. The shell still mounts; the review UI is what stays hidden, as it does for public Send today. |
| 5. Several tokens that fit in one transaction take that one-transaction path. No confirm screen appears. | Yes. Watch for one `walletSend`, `walletAction` `send`, and no `batch-send-confirm`. | L1 wording. The decided command is `wallet.beginBatchSend` returning `{ kind: "single" }`. |
| 6. A multi-transaction plan shows the confirm screen, with the recipient above the legs, and creates no pending record until Confirm. Each leg shows the trust shield, the token icon, the name, the amount being sent and the symbol, and that amount’s USD. Reject or Back signs nothing and keeps the amount draft. | Yes. Begin returns `{ kind: "batch" }` with an empty pending map. | USD is "the same price as the home `usdLabel`". The row's price input is `usdTotal`; `usdLabel` is the formatted full-balance string. Scale `usdTotal` by the sent raw amount over that row's raw balance, and omit the right side when `usdTotal` is absent. This is the same rule as the decided sentence, so it is not a separate finding. |
| 7. After Confirm, each transaction opens the existing approval, one at a time. With auto-approval on, each of those approvals signs without an extra tap. The last success returns to Tokens and the balances refresh. | Yes. | M1 for the session and the stash after that last success. The non-last success stays on `send-approval` and replaces `requestId`. |
| 8. Rejecting a later transaction leaves earlier broadcasts in place, drops the unsent groups, and returns to Tokens with a refresh. Rejecting the first leaves the amount draft. | Yes. | M1, because the session is what makes the next approval a batch approval. M4 uses this same ending when a rebuild cannot be queued. |
| 9. A plan whose SOL amount fits one reserve but not one reserve per transaction fails before any pending record exists. | Yes. `batchIsSolvent` is false for two groups at that balance. The All control still subtracts one reserve. | None. The amount screen stays up with the draft. |
| 10. Lock clears a stashed plan. A later queue for that id does not sign. | Yes, once the command result is fixed. | M1 and M6. `clearUnlockedMemory` today clears unlock material only. |

Hand test is one popup path: one transaction, then a batch, with token-detail Send still working afterward. No `test-web` change. No full-suite command. `npm run typecheck` and `npx tsx --test` on the two new batch-send files match a version that does not touch the dApp. Acceptance 9 is in those unit checks. Acceptance 10 is M6.

### Current-code sample (initial)

Current code not yet doing this version is not a design HIGH. There is no `wallet.beginBatchSend`, no batch stash, and no Tokens-tab Send row.

- Tokens and private balances share `home-token`. Recycle and refresh already sit in `.section-head-actions`. Refresh is hidden when `jsonRpcMissing` is set. `.privacy-actions` and `.token-detail-action` exist on token detail and on the private-balance panel. The Tokens list itself has no Send button. Token detail Send navigates to `token-send`.
- `halfSendAmount` halves the raw balance. `maxSendAmount` subtracts one `solReserveLamports` for SOL and returns the full raw balance otherwise. The batch card must not call `halfSendAmount`. That difference is the decided Spendable row.
- `homeTokenRowForSendBalance` replaces a combined row with the main member and clears `balanceRaw`. `handleBeginSend` loads rows for the signing pubkey only, builds one version-1 transaction, and inserts one `walletSend` pending with origin `airwave:wallet` and `walletAction` `send`. The gate checks live inline in that handler. `wallet/src/background/send/wallet-send-gate.ts` is new.
- `encodeWireTransaction` is the `@solana/kit` encoder. A null signature still occupies the signature slot (`stripWireSignatures` documents the 64 zero bytes). Close-empty's cap is `CLOSE_EMPTY_MAX_TX_BYTES` 1232. The batch packer can measure the same encoder against that cap. `buildWalletSendTransaction` also simulates and sets the compute-budget instructions, which is why a later rebuild can change the length (M4).
- `ApprovalHost` has no batch session. Public Send success clears the request id and navigates to `home-token`. Leaving `send-approval` for another view aborts the open pending. A batch success that must stay on the approval has to replace `requestId` without that navigation. `autoApproveWalletSend` runs when the shell loads.
- `SendPickScreen` consumes the private-send flag, then writes the public Send draft and returns to `token-send`. Back follows that flag for private Send and otherwise uses parent `token-send`.
- The batch draft and the stash are specified as memory. `clearUnlockedMemory` does not yet drop a batch plan. Home rows carry `usdTotal` for the full balance and tell callers not to parse `usdLabel`.

### Fix tracker (initial)

| ID | Grade | Status | Where it closes |
|----|-------|--------|-----------------|
| M1 | MEDIUM | open | INDEX Decided, Later transactions, Reject mid-wave, and Lock. HOW `queueBatchSend` result and `ApprovalHost`. |
| M2 | MEDIUM | open | INDEX Decided, Zero amounts, and Recipient. |
| M3 | MEDIUM | open | INDEX Decided, Spendable and Cards. |
| M4 | MEDIUM | open | INDEX Decided, Rebuild. |
| M5 | MEDIUM | open | INDEX Decided, Recipient and Account. HOW `SendPickScreen`. |
| M6 | MEDIUM | open | HOW Checks. |
| L1 | LOW | open, non-blocking | INDEX Acceptance 5 |
| L2 | LOW | open, non-blocking | HOW `BeginBatchSendResult` |
| L3 | LOW | open, non-blocking | INDEX Strings, dock labels |
| L4 | LOW | open, non-blocking | INDEX Decided, Amount |
| L5 | LOW | open, non-blocking | HOW Tracks |

Initial conclusion: no open HIGH. The proposal is feasible. The design gate passes. M1–M6 should be written into the contract before those paths are built.

## Round fix-1

Status words in this section are the fix-1 round. The living status is the tables above.

Reviewed again against the current INDEX decided sentences and acceptance, `docs/how.md`, `docs/reasoning.md`, and `HANDOFF.md`. No `wallet/src` code implements 0.64.0. IDs are not renumbered. HANDOFF says M1–M6 and L1–L5 are written into INDEX and HOW. The sentences below are in those files.

### Closed this round

- **M1 closed.** INDEX Confirm clears the session when confirm is abandoned. Later transactions: the last success does not call `wallet.queueBatchSend`, settling marks the stash `done`, and a later queue returns the stored `{ kind: "done", sent }` and does not sign. Reject mid-wave: Back matches Reject, and a later queue returns the stored result or `BATCH_NOT_READY` and does not sign. Lock: `clearUnlockedMemory` freezes the id and a later queue returns `BATCH_NOT_READY` and does not sign. HOW `ApprovalHost` lists the same four clears.
- **M2 closed.** INDEX Zero amounts omits empty, zero, and unparseable amounts, refuses an amount above spendable before begin, and inserts no pending on a worker error. Recipient refuses a recipient `useResolvedRecipient` would refuse, with the same keep-draft result.
- **M3 closed.** INDEX Spendable uses `homeTokenRowForSendBalance` then `maxSendAmount` for 50%, All, the slider, and the card balance. Pick still lists `homeTokenRows` and does not expand members. Cards name the public-send slice on the right. Reasoning states the main-member slice.
- **M4 closed.** INDEX Rebuild: a failed 1232 assert or a failed per-group solvent re-check inserts no pending, does not repack other groups, and takes the mid-wave ending. HOW `ApprovalHost` says the same.
- **M5 closed.** INDEX Recipient: while the batch return flag is set, Back and a chosen row return to the amount screen and keep the draft. Account: an active-account change clears the draft and leaves the batch views. HOW `SendPickScreen` and the account sentence match.
- **M6 closed.** HOW Track 2 checks: after `clearBatchSends`, `wallet.queueBatchSend` for the old id inserts no pending record and does not sign. The hand test is still the one popup path.
- **L1 closed.** Acceptance 5 names `wallet.beginBatchSend` and `{ kind: "single", requestId }`.
- **L2 closed.** The `groups` tuple requires two groups, then a rest.
- **L3 closed.** Amount and confirm primaries reuse `send.confirm`. The confirm secondary reuses `approval.reject`.
- **L4 closed.** The slider thumb shows the typed field’s share of spendable.
- **L5 closed.** Track 1 and Track 2 have separate check lists. Track 1’s list is the one-wire split, the zero-drop, and `kind: "single"`.

### Still open

H1, M7, M8, and M9 are the new gaps. L6 is the Product sentence that still says “not a valid amount” beside the Zero amounts row. The finding text recorded in this round:

#### H1 — Last success cannot be told from an earlier one — **open**

INDEX Later transactions says a success that is not the last calls `wallet.queueBatchSend`, and the last success does not. HOW says the popup session holds `{ batchId, sent }` after the first successful queue, and that it holds no wire bytes. `HomeViews` renders one view, so `batch-send-confirm` unmounts when `send-approval` opens. The `groups` array from `{ kind: "batch" }` lives on that confirm screen. The session that `ApprovalHost` reads after the unmount has a batch id and a broadcast count, and it has no group count.

A literal session cannot choose the next queue versus the Tokens exit. Calling queue on the last success violates the decided sentence. Skipping the call after the first success drops every later group, which acceptance 7 requires to open one approval at a time. `QueueBatchSendResult` is `{ kind: "queued", requestId }` or `{ kind: "done", sent }`. The queue that starts the last group still returns `queued`, because that group still has to be approved. The done result is specified for a later queue after the stash is already done.

Lock: the session set after the first successful queue holds `{ batchId, sent, groupCount }`. `groupCount` is `groups.length` from the begin result. `sent` starts at 0. Each approval success adds one to `sent`, then calls `wallet.queueBatchSend` only when `sent < groupCount`. When `sent === groupCount`, that success does not call `wallet.queueBatchSend`. It clears the session, refreshes tokens, and opens `home-token`.

#### M7 — **open**

INDEX says settling the last pending marks the stash `done` with the sent count, and that this success does not call `wallet.queueBatchSend`. HOW’s batch command handles begin, queue, and cancel. The existing settle path is `runWalletSendAfterApprove`, which reports `notify.settled` and does not know about a batch stash. No listed step writes `done`. A later queue is then still on the idempotent “request still pending” rule, which returns the same `requestId`, rather than the stored `{ kind: "done", sent }`. Lock: when that settle path settles the `requestId` stored on the queued batch and that group is the last, it marks the stash `done` with the broadcast count and inserts no further pending. The popup still does not call `wallet.queueBatchSend`.

#### M8 — **open**

The session-clear list is confirm abandon, approval Reject or Back, last success, and mid-wave reject. An active-account change is outside that list. `usePopupAppState` already sends `send-approval` home on an account change, and `navigateTo` aborts the open pending when it leaves that view. The proposal clears the draft and does not call `wallet.cancelBatchSend`, so the stash keeps the remaining groups. The next public Send success still sees the session and calls `wallet.queueBatchSend`, which can sign the next group. The top bar is hidden on `send-approval`; the active account still changes when another surface writes it, and the amount and confirm screens show the top bar while a confirm stash exists. Lock also clears the worker stash and leaves this popup session in place, so the next success still calls queue. The worker then returns `BATCH_NOT_READY` and does not sign, and the public Send success is handled as a batch queue. Lock: an active-account change clears the batch session and, while a `batchId` is still held, calls `wallet.cancelBatchSend` before leaving the batch views or `send-approval`. The existing leave still aborts the open pending. Lock clears the popup batch session as well as the stash. A later public Send has no batch session, so it does not call `wallet.queueBatchSend`.

#### M9 — **open**

The confirm USD scales the public-send slice’s `usdTotal` by the sent raw amount over that slice’s raw balance. For a combined account, `homeTokenRowForSendBalance` keeps the summed row’s `usdTotal` and clears `balanceRaw`. `tokenBalanceRawFromRow` then parses the member `uiAmountLabel`. The ratio uses the summed dollar total over the member balance. `mergeMultiOwnerRows` also leaves `balanceRaw` as the first owner’s raw, so the unscoped home row is the wrong denominator too. A single signing account is unchanged: the helper returns the row itself. Lock: when the active account is combined, the confirm leg omits USD. For every other account, keep the scale against that row, and omit USD when `usdTotal` is absent.

#### L6 — **open, non-blocking**

Product still says submit drops a card whose amount is zero or not a valid amount. Decided Zero amounts omits empty, zero, and unparseable amounts, and keeps an amount above spendable on the screen as an error. One Product clause should use those same words.

The multi-transaction path can be built once the session carries `groupCount`, the settle path writes `done`, an account change and lock clear the popup session, and a combined confirm leg omits USD. Pending stays in the service worker. The draft and the stash stay memory. No new storage key, `WalletAction`, or Wallet Standard method. The proposal is feasible.

## Round fix-2

Reviewed again against the current INDEX decided sentences and acceptance, `docs/how.md`, `docs/reasoning.md`, and `HANDOFF.md`. No `wallet/src` code implements 0.64.0. IDs are not renumbered. HANDOFF says H1, M7, M8, and M9 are in INDEX and HOW. The sentences below are in the files, not taken from that claim alone.

### Closed this round

- **H1 closed.** INDEX Later transactions: the session set after the first successful queue is `{ batchId, sent, groupCount }`. `groupCount` is `groups.length`. `sent` starts at 0. Each approval success adds one to `sent` and calls `wallet.queueBatchSend` with that `settledRequestId` only when `sent < groupCount`, and replaces the open approval without navigating away. When `sent === groupCount`, that success does not call `wallet.queueBatchSend`. It clears the session, forces a token refresh, and opens `home-token`. HOW `batch-send-session.ts` has the same counter. HOW `ApprovalHost` says the last success opens Tokens and does not call queue. For two or more groups, the previous success is the one that queues the last group.
- **M7 closed.** HOW service worker: `runWalletSendAfterApprove` marks the stash `done` with the broadcast count when the settled `requestId` is the one stored on the queued batch and that group is the last, and it inserts no further pending. The popup still does not call `wallet.queueBatchSend`. INDEX Later transactions says settling that last pending marks the stash `done` and that a later queue returns the stored `{ kind: "done", sent }`.
- **M8 closed.** INDEX Account: an active-account change clears the batch draft and the batch session. While a `batchId` is still held, it calls `wallet.cancelBatchSend` before leaving the batch views or `send-approval`. The existing leave still aborts the open pending. INDEX Lock: the same lock clears the popup batch session. A later public Send has no batch session, so it does not call `wallet.queueBatchSend`. HOW `ApprovalHost` lists the account-change clear, the lock clear, the cancel, and the same public-Send result.
- **M9 closed.** INDEX More than one transaction: when the active account is combined, the confirm USD is omitted. For every other account, that USD scales the row’s `usdTotal` by the sent raw amount over that row’s raw balance, and is omitted when `usdTotal` is absent. Reasoning states why the combined row omits USD.
- **L6 closed.** INDEX Product: submit omits a card whose amount is empty, zero, or unparseable. An amount above that card’s spendable stays on the amount screen and sends nothing. The Zero amounts row uses the same omit and the same keep-draft error.

### Still open

L7 is the only new gap. Acceptance 6 still says every leg shows that amount’s USD. The decided row omits it for a combined account. That is wording. It does not change the decided rule, and the hand test stays the one popup path.

No new HIGH and no new MEDIUM. Pending stays in the service worker. The draft and the stash stay memory. No new storage key, `WalletAction`, or Wallet Standard method. The proposal is feasible. The design gate passes.

## Round fix-3

Reviewed again against the current INDEX decided sentences and acceptance, `docs/how.md`, `docs/reasoning.md`, and `HANDOFF.md`. No `wallet/src` code implements 0.64.0. IDs are not renumbered. The only contract change since fix-2 is Acceptance 6.

### Closed this round

- **L7 closed.** INDEX Acceptance 6: a combined account omits the USD. Every other account shows that amount’s USD, and omits it when the home row has no USD. INDEX More than one transaction: when the active account is combined, the right side is omitted. For every other account, that USD is the amount being sent, scaled from the row’s `usdTotal` by the sent raw amount over that row’s raw balance, and it is omitted when `usdTotal` is absent. “That amount’s USD” is that scale. “The home row has no USD” is `usdTotal` absent: the home row shows `usdLabel`, and that label is empty when there is no price and `usdTotal` is omitted. Reasoning already states the combined omit. HOW does not restate the confirm-row chrome; INDEX owns it.

### Still open

None. The Product paragraph still names the confirm row’s right side as that amount’s USD. The omit is locked in More than one transaction and in Acceptance 6, which now match, so that shorter Product sentence is not a new finding.

No new HIGH and no new MEDIUM. Pending stays in the service worker. The draft and the stash stay memory. No new storage key, `WalletAction`, or Wallet Standard method. The proposal is feasible. The design gate passes.
