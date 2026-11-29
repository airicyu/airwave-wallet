# Design review — 0.61.0 Airwave Wallet

- Date: 2026-11-29 (Asia/Hong_Kong)
- Round: **round 2** (initial round kept below)
- Role: design review (does not edit INDEX / HOW / reasoning / HANDOFF / code; this file is not the contract)
- Baseline: decided sentences and acceptance in [`../INDEX.md`](../INDEX.md); [`how.md`](./how.md), [`reasoning.md`](./reasoning.md), [`../HANDOFF.md`](../HANDOFF.md)
- Architecture bans: [`../../GUIDELINES.md`](../../GUIDELINES.md)
- Current-code sample: anchors named in how.md (send enqueue, approval shell, close-empty plan store, merge batch stash). Current code still uses the 0.60.0 approval frame; that lag is not a design HIGH.
- **Verdict (round 2):** no open HIGH. M1, M2, and L1 are closed in INDEX and HOW. The design gate passes. The proposal is feasible.

Parent 0.60.0 is shipped and only constrains Scaled UI Amount display. This INDEX keeps chain amounts raw and reuses those display rules. Backlog items are not part of this contract. HANDOFF still says to wait for the user before this gate; this round exists because the review was requested.

## Load-bearing decisions

Reasoning names the dropped alternatives: auto-sign (including the Android first-tap sign), and a thinner confirm that drops expected changes, the inspector, or the fee card. The kept split is initiator: wallet-driven actions share one confirm sheet; site and dApp `signTransaction` / `signAndSendTransaction` keep submit-tx-for-approval. Pending stays in service-worker memory. Close-empty plans and merge batches of 53 or more notes stay on their existing in-memory ids and move onto that sheet. That matches the standing pending, custody, and no-broadcast rules. No new Wallet Standard method is declared.

## Findings (this round)

Closed = written into INDEX / HOW / HANDOFF. Open = the contract still diverges. Non-blocking = record only.

### HIGH

None.

### MEDIUM

| ID | Status | Basis |
|----|--------|-------|
| M1 | **open** | Close-empty and Merge of 53+ notes are not a `walletSend` pending. Today `ui.simulatePendingTx`, the inspector URL, Sign AI, and the cluster-mismatch probe all read one pending sign transaction (`wallet/src/approval/shell/sign-tx.ts`, `blockhash-probe.ts`). HOW says to open that same shell bound to `planId` or `batchId`, and INDEX still requires aggregated built changes, one inspector per built transaction, Sign AI when enabled, and the same rules that disable Approve. Those sentences do not say what the shell simulates, or what disables Confirm, when there is no single pending payload. Write one decided sentence: these waves do not enqueue `walletSend`; the shell loads the service-worker plan or batch by id; the expected-changes card uses the built wave totals (close-empty reclaim and plan fee, or the private merge amount plus fees), not one `ui.simulatePendingTx` of a single pending; cluster-mismatch and the other existing Approve-disable rules run on every built transaction in the wave; Sign AI, when enabled, uses the existing slot for that wave. |
| M2 | **open** | The decided “After Confirm” row sends wallet-driven success through Confirming, then Confirmed, and carves out only close-empty result counts. Acceptance item 4 checks the shared Merge sheet, one Confirm, and Back. It does not ask the tester to see Confirming then Confirmed for a 53-note wave. Current `finishMergeBatch` returns `{ sent }` and the form navigates Home, and a throw mid-loop can leave earlier transactions already broadcast. Add that status walk to acceptance item 4, and state whether a mid-wave send failure still ends on the existing send-status error path (the pre-Confirm rule remains “sign none until Confirm”). |

### LOW

| ID | Status | Basis |
|----|--------|-------|
| L1 | **open** | Under Shared confirm sheet, “Confirming and confirmed states reuse the existing send-status screens” can be read as covering close-empty. The close-empty section already keeps the existing sending and result screens. One clause on the shared bullet that it applies to `walletSend` actions would remove the clash. |

## Acceptance cross-check

| Acceptance sentence | Testable at design level | Gap |
|---------------------|--------------------------|-----|
| 1. Public Send Review, Confirm send, Back keeps fields, Confirm broadcasts, first Review does not | Yes | None |
| 2. Shield, Unshield, private Send titles, private amounts, Back keeps values | Yes | None |
| 3. Register from private tab and Shield; Back signs nothing | Yes | None |
| 4. Merge ≤52 and ≥53 on the shared sheet; one Confirm; Back cancels and keeps selection | Yes for the sheet and Back | M2: Confirming / Confirmed (and a mid-wave send failure) are not in this step |
| 5. Close-empty Confirm reclaim, two-tx plan is one confirm, Back keeps checks, then existing result screens; thin confirm is gone | Yes | M1: which simulate result paints the card is not testable from the sentence alone; the visible SOL, fee, and inspector checks are |
| 6. test-web sign still has Site, Sign transaction, Approve, distinct from Confirm send | Yes | None |
| 7. Popup stays about 422×600; side panel confirm is not a tab | Yes | None |
| 8. `npm run typecheck` in `wallet/` | Yes | None |

No “and so on” step. Connect, `signMessage`, and `signIn` stay out of scope. The hand-test names toolbar popup and side panel, and test-web for the unchanged site path.

## Current-code sample

Current code not yet doing this version is not a design HIGH.

- `wallet.beginSend` and `queueWalletSend` enqueue kind `walletSend`, origin `airwave:wallet`, `uiHost` from the sender. `displayOrigin` labels that origin “Airwave”. `renderSignShell` always uses the sign-transaction title and Approve. `ApprovalSign` always lays out a Site row. This matches the INDEX “current path” and is what 0.61.0 changes. Pending is an in-memory map; the popout URL carries `requestId` only. No conflict with the pending ban.
- Reject of that pending already returns through `ApprovalHost` `onWalletSendReject` to the starting form, including Register’s Shield or private-tab return. Success uses send-status. The proposal reuses that return with Back instead of Reject.
- Close-empty unsigned bytes and fee snapshot live in a service-worker `Map` (`plan-store.ts`) with a TTL. The popup holds the plan summary and `planId`, then `wallet.commitCloseEmpty` signs. There is no approval expected-changes card. HOW’s “bind the shell to `planId`” matches that store. The popup summary is not a second pending authority.
- Merge of 53+ notes stashes wires in a service-worker `Map` (`merge-batch.ts`). Confirm calls `wallet.finishMergeBatch`, which takes the batch and sends each wire, then the form goes Home. There is no shared inspector body. The proposal’s cancel path matches `wallet.cancelMergeBatch`.
- Nothing in this sample advertises an unimplemented Wallet Standard method, persists a password, or broadcasts a sign result to every tab.

## Fix tracker

| ID | Grade | Status | Where it closed |
|----|-------|--------|-----------------|
| M1 | MEDIUM | closed in round 2 | INDEX Decided “Multi-tx”; HOW “Intended shape” (plan / batch, no `walletSend`, wave totals, per-tx disable rules, Sign AI slot) |
| M2 | MEDIUM | closed in round 2 | INDEX acceptance item 4; INDEX Decided “After Confirm”; HOW “Intended shape” (Confirming, Confirmed, mid-wave stop on the existing send-status error) |
| L1 | LOW | closed in round 2 | INDEX “Shared confirm sheet”: Confirming / Confirmed apply to `walletSend` actions; close-empty keeps its sending and result screens |

## Round 2

Reviewed again against the current INDEX, HOW, reasoning, and HANDOFF. No new finding. Parent 0.60.0 still only constrains Scaled UI Amount display; this INDEX still keeps chain amounts raw.

### M1 — closed

The Multi-tx decided row and HOW now say close-empty plans and Merge of 53 or more notes do not enqueue `walletSend`. The shell loads the service-worker plan or batch by its existing in-memory id. The expected-changes card uses built wave totals, not one `ui.simulatePendingTx` of a single pending payload. Cluster-mismatch and the other rules that already disable Approve run on every built transaction; any one disables Confirm. Sign AI, when enabled, uses the existing slot for that wave.

### M2 — closed

Acceptance item 4 now asks the tester to see Confirming, then Confirmed, then the current Home exit for a 53-note Merge. The same item, the After Confirm row, and HOW state that a send failure after one or more transactions in that wave have already broadcast stops the rest, leaves those broadcasts as sent, and shows the existing send-status error. The pre-Confirm rule remains sign none until Confirm.

### L1 — closed

The shared confirm bullet now limits Confirming and Confirmed to `walletSend` actions and points close-empty at its own sending and result screens.

### Architecture

Pending stays in service-worker memory and is not written to `chrome.storage`. Wallet-driven confirm stays in the popup or side panel; the existing `walletSend` path still addresses the originating view by `requestId`. Close-empty and large Merge keep their in-memory ids. No handwritten rehydrate bus, no pending in durable Zustand, no hardcoded password, no new Wallet Standard method, and no first-tap auto-sign. Site `signTransaction` and `signAndSendTransaction` keep Site chrome, Sign transaction, and Approve.

### HIGH / MEDIUM / LOW this round

None open. No new IDs.

## Prior rounds

| Round | Date | Conclusion |
|-------|------|------------|
| initial | 2026-11-29 | No HIGH. Gate passes. Proposal is feasible. M1 and M2 should be written into INDEX / HOW before implementation. |
| round 2 | 2026-11-29 | M1, M2, and L1 closed in the contract. No open HIGH or MEDIUM. Gate passes. Proposal is feasible. Proceed. |
