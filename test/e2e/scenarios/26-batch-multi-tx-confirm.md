# Batch send, more than one transaction: confirm screen and queue (0.64.0)

**Shell:** real Side panel (`#btn-shell-to-sidebar` from the Home popup).

**Prep:** the account needs SOL (about 2) **and at least 8 distinct SPL tokens with a balance**, so the plan must split. Mint them on the local validator only, with the loop in `25` (change `for i in 1 2 3` to `for i in 1 2 3 4 5 6 7 8`). Do not reset the ledger. Refresh the Tokens tab afterwards.

Why 8: with a throwaway recipient (no destination token accounts), each SPL leg is a create-ATA plus `transferChecked`. Measured wire size for version-1 messages with priority fee 5000: 7 distinct SPL legs ≈ 1157 bytes, 8 ≈ 1282 bytes (cap 1232). So 8 SPL legs split into two transactions; SOL as a ninth leg does not change that. If the recipient already holds those token accounts, the split comes at 10 legs (9 ≈ 1212, 10 ≈ 1326). The popup does not decide the split; the service worker does.

**Settings:** Same as `22`. Language English.

Recipient: a fresh throwaway pubkey.

## Part A — confirm screen, Reject keeps the draft (auto-approval On)

1. Tokens tab **Send** → pick → **Select all** (SOL + 8 SPL) → **Next**.
2. Paste the throwaway pubkey in `#batch-recipient`. Set small amounts: `0.1` SOL, `1` on each SPL card. Press dock **Confirm**.
3. `#screen-batch-send-confirm` opens, header **Confirm send**. At the top is the resolved line for the recipient (not editable). Under it, the legs as home token rows grouped by transaction (`.batch-confirm-groups` holds one list per transaction, 10px apart): trust shield, token icon, token name, amount + symbol, and USD on the right when the home row has USD. There is no intro sentence. The dock has **Reject** (`#dock-secondary`) and **Confirm** (`#dock-primary`).
4. Press **Reject**. Nothing is signed. The popup returns to `#screen-batch-send` with the recipient and all amounts kept.
5. Press Confirm again to reach the confirm screen, then header Back (`#btn-back`). Same ending: amount screen, draft kept.

## Part B — Confirm walks one approval per transaction

6. From the amount screen, Confirm → confirm screen → dock **Confirm**. The existing Send approval opens for the first transaction only. With auto-approval On it signs and submits without an extra tap (confirming spinner).
7. When the first transaction settles, the approval for the next transaction replaces it in place (no navigation away). It also auto-approves.
8. After the last transaction settles, the popup returns to Tokens and the balances refresh. After Refresh, SOL and the SPL balances are lower by the sent amounts (plus fees and ATA rent).

**Pass:** the confirm screen appears only for a multi-transaction plan, shows recipient then grouped legs, Reject / Back sign nothing and keep the draft, and Confirm runs one approval per transaction, ending on Tokens with refreshed balances.

## Optional — auto-approval Off, reject mid-wave

Turn **Wallet-driven transaction auto approval** Off. Repeat steps 1–3 and dock **Confirm**. The first approval shows the review with **Confirm send** heading, Reject / Approve. Press **Approve** and let it settle; the second approval opens as a review. Press **Reject**. Because one transaction was already broadcast, the draft is cleared and the popup returns to Tokens with a refresh (the first transaction's transfers stay on chain). Turn auto-approval back On.

Rejecting the first approval instead (nothing broadcast) returns to the amount screen with the draft kept.

Out of scope for this run: lock during a wave, account switch during a wave, and the SOL-budget failure for extra reserves (unit-tested in `batch-pack.test.ts` / `batch-send-stash.test.ts`).
